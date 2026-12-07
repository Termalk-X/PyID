import { KEYWORDS } from "./keywords.js";

export function tokenize(code, options = {}) {
  const tokens = [];
  const lines = code.split("\n");
  const diagnostics = options.diagnostics ?? null;

  function reportError(message, line) {
    if (!diagnostics) {
      throw new Error(message);
    }

    diagnostics.push({
      message,
      line,
      severity: "error",
      source: "PyID Tokenizer",
    });
  }
  const indentStack = [0];
  let expectFunctionName = false;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex];

    // Abaikan baris kosong
    if (line.trim() === "") continue;

    // Hitung indentasi
    const indentation = line.match(/^[ \t]*/)[0];

    if (indentation.includes("\t")) {
      reportError(
        `Tab tidak diperbolehkan pada indentasi baris ${lineIndex + 1}`,
        lineIndex + 1,
      );

      if (diagnostics) {
        continue;
      }
    }

    if (indentation.length % 2 !== 0) {
      reportError(
        `Indentasi harus menggunakan kelipatan 2 spasi pada baris ${lineIndex + 1}`,
        lineIndex + 1,
      );

      if (diagnostics) {
        continue;
      }
    }

    const indentationLevel = indentation.length / 2;
    const currentIndent = indentStack[indentStack.length - 1];

    if (indentationLevel > currentIndent) {
      indentStack.push(indentationLevel);

      tokens.push({
        type: "INDENT",
        value: indentationLevel,
        line: lineIndex + 1,
      });
    } else if (indentationLevel < currentIndent) {
      while (indentationLevel < indentStack[indentStack.length - 1]) {
        indentStack.pop();

        tokens.push({
          type: "DEDENT",
          value: indentationLevel,
          line: lineIndex + 1,
        });
      }

      if (indentationLevel !== indentStack[indentStack.length - 1]) {
        reportError(
          `Indentasi tidak valid pada baris ${lineIndex + 1}`,
          lineIndex + 1,
        );

        if (diagnostics) {
          continue;
        }
      }
    }

    let i = indentation.length;

    while (i < line.length) {
      const char = line[i];
      // Komentar
      if (char === "#") {
        break;
      }

      if (/\s/.test(char)) {
        i++;
        continue;
      }

      // String
      if (char === '"' || char === "'") {
        const quote = char;
        let value = "";
        i++;

        while (i < line.length && line[i] !== quote) {
          if (line[i] === "\\" && i + 1 < line.length) {
            value += line[i] + line[i + 1];
            i += 2;
          } else {
            value += line[i];
            i++;
          }
        }

        if (i >= line.length) {
          reportError(
            `String tidak ditutup pada baris ${lineIndex + 1}`,
            lineIndex + 1,
          );

          if (diagnostics) {
            break;
          }
        }

        i++;

        tokens.push({
          type: "STRING",
          value: quote + value + quote,
          line: lineIndex + 1,
        });

        continue;
      }

      // Number
      // Number
      if (/[0-9]/.test(char)) {
        let value = "";
        let dotCount = 0;

        while (i < line.length && /[0-9.]/.test(line[i])) {
          if (line[i] === ".") {
            dotCount++;
          }

          value += line[i];
          i++;
        }

        if (dotCount > 1) {
          reportError(
            `Format angka tidak valid '${value}' pada baris ${lineIndex + 1}`,
            lineIndex + 1,
          );

          if (diagnostics) {
            continue;
          }
        }

        tokens.push({
          type: "NUMBER",
          value,
          line: lineIndex + 1,
        });

        continue;
      }

      // Identifier dan keyword
      if (/[a-zA-Z_]/.test(char)) {
        let value = "";

        while (i < line.length && /[a-zA-Z0-9_]/.test(line[i])) {
          value += line[i];
          i++;
        }

        const isFunctionName = expectFunctionName;
        const isFunctionCall =
          value === "dalam" && /^\s*\(/.test(line.slice(i));

        tokens.push({
          type:
            !isFunctionName && !isFunctionCall && KEYWORDS[value]
              ? "KEYWORD"
              : "IDENTIFIER",

          value:
            !isFunctionName && !isFunctionCall && KEYWORDS[value]
              ? KEYWORDS[value]
              : value,

          raw: value,
          line: lineIndex + 1,
        });

        if (value === "fungsi" && KEYWORDS[value] === "def") {
          expectFunctionName = true;
        } else if (isFunctionName) {
          expectFunctionName = false;
        }

        continue;
      }

      // Operator
      const operators = [
        "**",
        "==",
        "!=",
        ">=",
        "<=",
        "+=",
        "-=",
        "*=",
        "/=",
        "%=",
      ];

      const operator = operators.find((op) => line.startsWith(op, i));

      if (operator) {
        tokens.push({
          type: "OPERATOR",
          value: operator,
          line: lineIndex + 1,
        });

        i += operator.length;
        continue;
      }

      // Simbol
      const symbols = {
        "=": "OPERATOR",
        "+": "OPERATOR",
        "-": "OPERATOR",
        "*": "OPERATOR",
        "/": "OPERATOR",
        "%": "OPERATOR",
        ">": "OPERATOR",
        "<": "OPERATOR",

        "(": "LPAREN",
        ")": "RPAREN",
        "[": "LBRACKET",
        "]": "RBRACKET",
        "{": "LBRACE",
        "}": "RBRACE",

        ".": "DOT",
        ",": "COMMA",
        ":": "COLON",
        "@": "AT",
      };

      if (symbols[char]) {
        tokens.push({
          type: symbols[char],
          value: char,
          line: lineIndex + 1,
        });

        i++;
        continue;
      }

      reportError(
        `Karakter tidak dikenal '${char}' pada baris ${lineIndex + 1}`,
        lineIndex + 1,
      );

      if (diagnostics) {
        i++;
        continue;
      }
    }

    tokens.push({
      type: "NEWLINE",
      value: "\\n",
      line: lineIndex + 1,
    });
  }

  // Tutup seluruh blok yang masih terbuka
  while (indentStack.length > 1) {
    indentStack.pop();

    tokens.push({
      type: "DEDENT",
      value: 0,
      line: lines.length,
    });
  }

  return tokens;
}
