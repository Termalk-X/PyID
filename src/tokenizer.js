import { KEYWORDS } from "./keywords.js";

export function tokenize(code) {
  const tokens = [];
  const lines = code.split("\n");

  const indentStack = [0];
  let expectFunctionName = false;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const line = lines[lineIndex];

    // Abaikan baris kosong
    if (line.trim() === "") continue;

    // Hitung indentasi
    const indentation = line.match(/^ */)[0].length;
    const currentIndent = indentStack[indentStack.length - 1];

    if (indentation > currentIndent) {
      indentStack.push(indentation);

      tokens.push({
        type: "INDENT",
        value: indentation,
        line: lineIndex + 1,
      });
    } else if (indentation < currentIndent) {
      while (indentation < indentStack[indentStack.length - 1]) {
        indentStack.pop();

        tokens.push({
          type: "DEDENT",
          value: indentation,
          line: lineIndex + 1,
        });
      }

      if (indentation !== indentStack[indentStack.length - 1]) {
        throw new Error(`Indentasi tidak valid pada baris ${lineIndex + 1}`);
      }
    }

    let i = indentation;

    while (i < line.length) {
      const char = line[i];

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
          throw new Error(`String tidak ditutup pada baris ${lineIndex + 1}`);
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
      if (/[0-9]/.test(char)) {
        let value = "";

        while (i < line.length && /[0-9.]/.test(line[i])) {
          value += line[i];
          i++;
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
      const operators = ["==", "!=", ">=", "<=", "+=", "-=", "*=", "/="];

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
        ">": "OPERATOR",
        "<": "OPERATOR",
        "(": "LPAREN",
        ")": "RPAREN",
        "[": "LBRACKET",
        "]": "RBRACKET",
        ",": "COMMA",
        ":": "COLON",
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

      throw new Error(
        `Karakter tidak dikenal '${char}' pada baris ${lineIndex + 1}`,
      );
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
