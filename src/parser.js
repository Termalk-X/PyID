export function parse(tokens) {
  let current = 0;
  const functions = new Map();
  // Membaca token saat ini
  function peek() {
    return tokens[current];
  }

  // Mengambil token dan maju ke token berikutnya
  function advance() {
    return tokens[current++];
  }

  // Memeriksa tipe token
  function match(type) {
    if (peek()?.type === type) {
      return advance();
    }

    return null;
  }

  // Memastikan token sesuai
  function consume(type, message) {
    const token = match(type);

    if (!token) {
      throw new Error(message);
    }

    return token;
  }

  // Memproses statement
  function parseStatement() {
    if (peek()?.type === "KEYWORD" && peek().value === "ASSIGN") {
      return parseVariableDeclaration();
    }
    if (peek()?.type === "KEYWORD" && peek().value === "if") {
      return parseIfStatement();
    }
    if (peek()?.type === "KEYWORD" && peek().value === "while") {
      return parseWhileStatement();
    }
    if (
      peek()?.type === "IDENTIFIER" &&
      tokens[current + 1]?.type === "OPERATOR" &&
      ["=", "+=", "-=", "*=", "/="].includes(tokens[current + 1].value)
    ) {
      return parseAssignmentStatement();
    }
    if (peek()?.type === "KEYWORD" && peek().value === "for") {
      return parseForStatement();
    }
    if (peek()?.type === "KEYWORD" && peek().value === "break") {
      advance();
      match("NEWLINE");

      return { type: "BreakStatement" };
    }
    if (peek()?.type === "KEYWORD" && peek().value === "continue") {
      advance();
      match("NEWLINE");

      return { type: "ContinueStatement" };
    }
    if (peek()?.type === "KEYWORD" && peek().value === "def") {
      return parseFunctionDeclaration();
    }
    if (peek()?.type === "KEYWORD" && peek().value === "return") {
      return parseReturnStatement();
    }

    return parseExpressionStatement();
  }

  function parseFunctionDeclaration() {
    advance();

    const name = consume("IDENTIFIER", "Nama fungsi diperlukan");

    consume("LPAREN", "Kurung '(' diperlukan");

    const params = [];
    let hasDefault = false;

    while (peek()?.type !== "RPAREN") {
      if (!peek()) {
        throw new Error("Kurung ')' tidak ditemukan");
      }

      const paramName = consume(
        "IDENTIFIER",
        "Nama parameter diperlukan",
      ).value;

      let defaultValue = null;

      if (peek()?.type === "OPERATOR" && peek().value === "=") {
        advance();
        defaultValue = parseExpression();
      }

      if (defaultValue !== null) {
        hasDefault = true;
      } else if (hasDefault) {
        throw new Error(
          "Parameter wajib tidak boleh setelah parameter default",
        );
      }

      params.push({
        name: paramName,
        defaultValue,
      });

      if (!match("COMMA")) {
        break;
      }
    }
    const requiredParams = params.filter(
      (param) => param.defaultValue === null,
    ).length;

    functions.set(name.value, {
      requiredParams,
      totalParams: params.length,
    });
    consume("RPAREN", "Kurung ')' diperlukan");
    consume("COLON", "Tanda ':' diperlukan");

    const body = parseBlock();

    return {
      type: "FunctionDeclaration",
      name: name.value,
      params,
      body,
    };
  }

  function parseReturnStatement() {
    advance();

    const argument = parseExpression();

    return {
      type: "ReturnStatement",
      argument,
    };
  }

  function parseForStatement() {
    advance();

    const variable = consume("IDENTIFIER", "Nama variabel diperlukan");

    consume("KEYWORD", "Keyword 'dalam' diperlukan");

    const iterable = parseExpression();

    consume("COLON", "Tanda ':' diperlukan");

    const body = parseBlock();

    return {
      type: "ForStatement",
      variable: variable.value,
      iterable,
      body,
    };
  }

  function parseAssignmentStatement() {
    const name = advance().value;
    const operator = advance().value;
    const value = parseExpression();

    match("NEWLINE");

    return {
      type: "AssignmentStatement",
      name,
      operator,
      value,
    };
  }

  function parseBlock() {
    consume("NEWLINE", "Baris baru diperlukan");
    consume("INDENT", "Indentasi diperlukan");

    const body = [];

    while (peek() && peek().type !== "DEDENT") {
      if (match("NEWLINE")) continue;

      body.push(parseStatement());
    }

    consume("DEDENT", "Akhir blok tidak ditemukan");

    return body;
  }

  function parseIfStatement() {
    advance();

    const condition = parseExpression();

    consume("COLON", "Tanda ':' diperlukan");

    const consequent = parseBlock();

    let alternate = null;

    if (peek()?.type === "KEYWORD" && peek().value === "elif") {
      alternate = parseIfStatement();
    } else if (peek()?.type === "KEYWORD" && peek().value === "else") {
      advance();

      consume("COLON", "Tanda ':' diperlukan");

      alternate = parseBlock();
    }

    return {
      type: "IfStatement",
      condition,
      consequent,
      alternate,
    };
  }
  function parseWhileStatement() {
    advance();

    const condition = parseExpression();

    consume("COLON", "Tanda ':' diperlukan");

    const body = parseBlock();

    return {
      type: "WhileStatement",
      condition,
      body,
    };
  }
  // Deklarasi variabel
  function parseVariableDeclaration() {
    advance();

    const name = consume("IDENTIFIER", "Nama variabel tidak ditemukan");

    const operator = consume("OPERATOR", "Operator '=' diperlukan");

    if (operator.value !== "=") {
      throw new Error("Deklarasi variabel harus menggunakan '='");
    }

    const value = parseExpression();

    match("NEWLINE");

    return {
      type: "VariableDeclaration",
      name: name.value,
      value,
    };
  }

  // Expression statement
  function parseExpressionStatement() {
    const expression = parseExpression();

    match("NEWLINE");

    return {
      type: "ExpressionStatement",
      expression,
    };
  }

  // Prioritas operator
  function getPrecedence(operator) {
    const precedence = {
      or: 1,
      and: 2,

      "==": 3,
      "!=": 3,
      ">": 3,
      "<": 3,
      ">=": 3,
      "<=": 3,

      "+": 4,
      "-": 4,

      "*": 5,
      "/": 5,
      "%": 5,
    };

    return precedence[operator] ?? 0;
  }

  // Binary expression
  function parseBinaryExpression(minPrecedence = 1) {
    let left = parsePrimary();

    while (
      peek()?.type === "OPERATOR" ||
      (peek()?.type === "KEYWORD" && ["and", "or"].includes(peek().value))
    ) {
      const operator = peek().value;
      const precedence = getPrecedence(operator);

      if (precedence < minPrecedence) {
        break;
      }

      advance();

      const right = parseBinaryExpression(precedence + 1);

      left = {
        type: "BinaryExpression",
        left,
        operator,
        right,
      };
    }

    return left;
  }

  // Primary expression
  function parsePrimary() {
    const token = advance();

    if (!token) {
      throw new Error("Ekspresi tidak lengkap");
    }

    // Number
    if (token.type === "NUMBER") {
      return {
        type: "Literal",
        value: Number(token.value),
      };
    }

    // String
    if (token.type === "STRING") {
      return {
        type: "Literal",
        value: token.value.slice(1, -1),
      };
    }
    // Boolean dan None
    if (token.type === "KEYWORD") {
      if (token.value === "True") {
        return {
          type: "Literal",
          value: true,
        };
      }

      if (token.value === "False") {
        return {
          type: "Literal",
          value: false,
        };
      }

      if (token.value === "None") {
        return {
          type: "Literal",
          value: null,
        };
      }

      if (token.value === "not") {
        return {
          type: "UnaryExpression",
          operator: "not",
          argument: parsePrimary(),
        };
      }
    }

    // Unary minus
    if (token.type === "OPERATOR" && token.value === "-") {
      return {
        type: "UnaryExpression",
        operator: "-",
        argument: parsePrimary(),
      };
    }
    // Identifier dan keyword
    if (token.type === "IDENTIFIER" || token.type === "KEYWORD") {
      const name = token.value;

      // Function call
      if (match("LPAREN")) {
        const args = [];

        while (peek()?.type !== "RPAREN") {
          if (!peek()) {
            throw new Error("Kurung ')' tidak ditemukan");
          }

          args.push(parseExpression());

          if (!match("COMMA")) {
            break;
          }
        }

        consume("RPAREN", "Kurung ')' tidak ditemukan");

        const functionInfo = functions.get(name);

        if (functionInfo) {
          const received = args.length;

          if (
            received < functionInfo.requiredParams ||
            received > functionInfo.totalParams
          ) {
            throw new Error(
              `Fungsi '${name}' membutuhkan ${functionInfo.requiredParams}-${functionInfo.totalParams} argumen, tetapi menerima ${received}`,
            );
          }
        }

        return {
          type: "CallExpression",
          callee: name,
          args,
        };
      }

      return {
        type: "Identifier",
        name,
      };
    }

    // Parenthesized expression
    if (token.type === "LPAREN") {
      const expression = parseExpression();

      consume("RPAREN", "Kurung ')' tidak ditemukan");

      return expression;
    }

    if (token.type === "LBRACKET") {
      const elements = [];

      while (peek()?.type !== "RBRACKET") {
        if (!peek()) {
          throw new Error("Kurung ']' tidak ditemukan");
        }

        elements.push(parseExpression());

        if (!match("COMMA")) break;
      }

      consume("RBRACKET", "Kurung ']' tidak ditemukan");

      return {
        type: "ArrayExpression",
        elements,
      };
    }

    throw new Error(`Ekspresi tidak dikenal: ${token.value}`);
  }

  // Entry point expression
  function parseExpression() {
    return parseBinaryExpression();
  }

  // Program
  const body = [];

  while (current < tokens.length) {
    if (match("NEWLINE")) {
      continue;
    }

    body.push(parseStatement());
  }
  return {
    type: "Program",
    body,
  };
}
