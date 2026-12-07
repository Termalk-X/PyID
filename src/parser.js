export function parse(tokens, options = {}) {
  let current = 0;
  const functions = new Map();
  const constants = new Set();
  const diagnostics = options.diagnostics ?? null;

  function reportError(error, token = peek()) {
    if (!diagnostics) throw error;

    diagnostics.push({
      message: error.message,
      line: token?.line ?? 1,
      severity: "error",
    });
  }

  function synchronize() {
    while (peek()) {
      if (tokens[current - 1]?.type === "NEWLINE") return;

      if (peek().type === "NEWLINE") {
        advance();
        return;
      }

      if (peek().type === "DEDENT") return;

      advance();
    }
  }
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

  function consumeIdentifier(message = "Nama variabel diperlukan") {
    const token = peek();

    if (token?.type === "KEYWORD") {
      throw new Error(
        `Tidak boleh memakai '${token.raw ?? token.value}' sebagai nama variabel biasa`,
      );
    }

    return consume("IDENTIFIER", message);
  }

  // Memproses statement

  function parseStatement() {
    const token = peek();
    const next = tokens[current + 1];
    if (peek()?.type === "AT") {
      return parseDecoratedFunction();
    }
    // Assignment variabel atau atribut
    const assignmentStart =
      token?.type === "IDENTIFIER" ||
      (token?.type === "KEYWORD" && token.value === "self");

    if (
      assignmentStart &&
      (next?.type === "OPERATOR" || next?.type === "DOT")
    ) {
      let offset = current + 1;

      while (
        tokens[offset]?.type === "DOT" &&
        tokens[offset + 1]?.type === "IDENTIFIER"
      ) {
        offset += 2;
      }

      if (
        tokens[offset]?.type === "OPERATOR" &&
        ["=", "+=", "-=", "*=", "/=", "%="].includes(tokens[offset].value)
      ) {
        return parseAssignmentStatement();
      }
    }

    if (
      peek()?.type === "KEYWORD" &&
      ["ASSIGN", "CONST"].includes(peek().value)
    ) {
      return parseVariableDeclaration();
    }

    if (peek()?.type === "KEYWORD") {
      const handlers = {
        if: parseIfStatement,
        while: parseWhileStatement,
        for: parseForStatement,
        break: () => {
          advance();
          match("NEWLINE");
          return { type: "BreakStatement" };
        },
        continue: () => {
          advance();
          match("NEWLINE");
          return { type: "ContinueStatement" };
        },
        def: parseFunctionDeclaration,
        return: parseReturnStatement,
        global: parseGlobalStatement,
        nonlocal: parseNonlocalStatement,
        del: parseDeleteStatement,
        match: parseMatchStatement,
        pass: parsePassStatement,
        try: parseTryStatement,
        raise: parseRaiseStatement,
        assert: parseAssertStatement,
        with: parseWithStatement,
        yield: parseYieldStatement,
        class: parseClassDeclaration,
        import: parseImportStatement,
        from: parseFromImportStatement,
      };

      const handler = handlers[token.value];

      if (handler) {
        return handler();
      }
    }

    return parseExpressionStatement();
  }

  function parseDottedName() {
    let name = consumeIdentifier("Nama modul diperlukan").value;

    while (match("DOT")) {
      name +=
        "." + consumeIdentifier("Nama modul diperlukan setelah titik").value;
    }

    return name;
  }

  function parseImportNames() {
    const imports = [];

    do {
      const name = parseDottedName();
      let alias = null;

      if (peek()?.type === "KEYWORD" && peek().value === "as") {
        advance();
        alias = consumeIdentifier("Nama alias diperlukan").value;
      }

      imports.push({ name, alias });
    } while (match("COMMA"));

    return imports;
  }

  function parseImportStatement() {
    advance();

    const imports = parseImportNames();

    match("NEWLINE");

    return {
      type: "ImportStatement",
      imports,
    };
  }

  function parseFromImportStatement() {
    advance();

    const module = parseDottedName();

    if (peek()?.type !== "KEYWORD" || peek().value !== "import") {
      throw new Error("Keyword 'impor' diperlukan setelah nama modul");
    }

    advance();

    const imports = parseImportNames();

    match("NEWLINE");

    return {
      type: "FromImportStatement",
      module,
      imports,
    };
  }

  function parseDecoratedFunction() {
    const decorators = [];

    while (match("AT")) {
      const decorator = consume(
        "KEYWORD",
        "Nama dekorator diperlukan setelah @",
      );

      decorators.push(decorator.value);

      match("NEWLINE");
    }

    if (peek()?.type !== "KEYWORD" || peek().value !== "def") {
      throw new Error("Dekorator harus diikuti deklarasi fungsi");
    }

    const declaration = parseFunctionDeclaration();

    return {
      type: "DecoratedFunctionDeclaration",
      decorators,
      declaration,
    };
  }

  function parseClassDeclaration() {
    advance();

    const name = consumeIdentifier("Nama kelas diperlukan");

    let parent = null;

    if (match("LPAREN")) {
      parent = parseExpression();

      consume("RPAREN", "Kurung ')' diperlukan setelah kelas induk");
    }

    consume("COLON", "Tanda ':' diperlukan setelah deklarasi kelas");

    const body = parseBlock();

    return {
      type: "ClassDeclaration",
      name: name.value,
      parent,
      body,
    };
  }

  function parseYieldStatement() {
    advance();

    const argument = parseExpression();

    match("NEWLINE");

    return {
      type: "YieldStatement",
      argument,
    };
  }

  function validateIdentifier(token, context = "variabel biasa") {
    if (token?.type !== "IDENTIFIER") {
      throw new Error(
        `Tidak boleh memakai '${token?.raw ?? token?.value ?? "kosong"}' sebagai nama ${context}`,
      );
    }

    return token;
  }

  function parseWithStatement() {
    advance();

    const context = parseExpression();

    let alias = null;

    if (peek()?.type === "KEYWORD" && peek().value === "as") {
      advance();

      alias = consumeIdentifier(
        "Nama variabel setelah sebagai diperlukan",
      ).value;
    }

    consume("COLON", "Tanda ':' diperlukan setelah dengan");

    const body = parseBlock();

    return {
      type: "WithStatement",
      context,
      alias,
      body,
    };
  }

  function parseAssertStatement() {
    advance();

    const condition = parseExpression();
    let message = null;

    if (match("COMMA")) {
      message = parseExpression();
    }

    match("NEWLINE");

    return {
      type: "AssertStatement",
      condition,
      message,
    };
  }

  function parseRaiseStatement() {
    advance();

    const exception = parseExpression();

    match("NEWLINE");

    return {
      type: "RaiseStatement",
      exception,
    };
  }

  function parseTryStatement() {
    advance();

    consume("COLON", "Tanda ':' diperlukan setelah coba");

    const body = parseBlock();
    const handlers = [];

    // Blok kecuali
    while (peek()?.type === "KEYWORD" && peek().value === "except") {
      advance();

      let exceptionType = null;
      let alias = null;

      // Tipe error bersifat opsional
      if (peek()?.type !== "COLON") {
        exceptionType = parseExpression();

        // Alias error: kecuali ValueError sebagai error
        if (peek()?.type === "KEYWORD" && peek().value === "as") {
          advance();

          alias = consumeIdentifier("Nama alias kesalahan diperlukan").value;
        }
      }

      consume("COLON", "Tanda ':' diperlukan setelah kecuali");

      const handlerBody = parseBlock();

      handlers.push({
        exceptionType,
        alias,
        body: handlerBody,
      });
    }

    // Blok akhirnya
    let finalBody = null;

    if (peek()?.type === "KEYWORD" && peek().value === "finally") {
      advance();

      consume("COLON", "Tanda ':' diperlukan setelah akhirnya");

      finalBody = parseBlock();
    }

    if (handlers.length === 0 && finalBody === null) {
      throw new Error("Blok coba harus memiliki kecuali atau akhirnya");
    }

    return {
      type: "TryStatement",
      body,
      handlers,
      finalBody,
    };
  }

  function parsePassStatement() {
    advance();
    match("NEWLINE");

    return {
      type: "PassStatement",
    };
  }

  function parseMatchStatement() {
    advance();

    const subject = parseExpression();

    consume("COLON", "Tanda ':' diperlukan setelah cocokkan");

    const cases = parseCaseBlock();

    if (cases.length === 0) {
      throw new Error("Minimal harus ada satu kasus");
    }

    return {
      type: "MatchStatement",
      subject,
      cases,
    };
  }

  function parseCaseBlock() {
    consume("NEWLINE", "Baris baru diperlukan");
    consume("INDENT", "Indentasi kasus diperlukan");

    const cases = [];

    while (peek() && peek().type !== "DEDENT") {
      if (match("NEWLINE")) continue;

      if (peek()?.type !== "KEYWORD" || peek().value !== "case") {
        throw new Error("Keyword 'kasus' diperlukan");
      }

      advance();

      const pattern = parseExpression();

      consume("COLON", "Tanda ':' diperlukan setelah kasus");

      const body = parseBlock();

      cases.push({
        pattern,
        body,
      });
    }

    consume("DEDENT", "Akhir blok cocokkan tidak ditemukan");

    return cases;
  }

  function parseDeleteStatement() {
    advance();

    const names = [];

    names.push(
      consumeIdentifier("Nama variabel yang akan dihapus diperlukan").value,
    );

    while (match("COMMA")) {
      names.push(
        consumeIdentifier("Nama variabel yang akan dihapus diperlukan").value,
      );
    }

    match("NEWLINE");

    return {
      type: "DeleteStatement",
      names,
    };
  }

  function parseNonlocalStatement() {
    advance();

    const names = [];

    names.push(consumeIdentifier("Nama variabel nonlokal diperlukan").value);

    while (match("COMMA")) {
      names.push(consumeIdentifier("Nama variabel nonlokal diperlukan").value);
    }

    match("NEWLINE");

    return {
      type: "NonlocalStatement",
      names,
    };
  }

  function parseFunctionDeclaration() {
    advance();

    const name = consumeIdentifier("Nama fungsi diperlukan");

    consume("LPAREN", "Kurung '(' diperlukan");

    const params = [];
    let hasDefault = false;

    while (peek()?.type !== "RPAREN") {
      if (!peek()) {
        throw new Error("Kurung ')' tidak ditemukan");
      }

      let paramType = "normal";

      if (peek()?.type === "OPERATOR" && peek().value === "**") {
        advance();
        paramType = "keyword_variadic";
      } else if (peek()?.type === "OPERATOR" && peek().value === "*") {
        advance();
        paramType = "variadic";
      }
      if (
        paramType === "normal" &&
        params.some((param) =>
          ["variadic", "keyword_variadic"].includes(param.paramType),
        )
      ) {
        throw new Error(
          "Parameter biasa tidak boleh setelah *args atau **kwargs",
        );
      }

      if (
        paramType !== "keyword_variadic" &&
        params.some((param) => param.paramType === "keyword_variadic")
      ) {
        throw new Error("Parameter **kwargs harus berada di posisi terakhir");
      }

      let paramName;

      if (peek()?.type === "KEYWORD" && peek().value === "self") {
        paramName = advance().value;
      } else {
        paramName = consumeIdentifier("Nama parameter diperlukan").value;
      }
      if (
        paramType === "variadic" &&
        params.some((param) => param.paramType === "variadic")
      ) {
        throw new Error("Parameter *args hanya boleh dideklarasikan sekali");
      }
      if (
        paramType === "keyword_variadic" &&
        params.some((param) => param.paramType === "keyword_variadic")
      ) {
        throw new Error("Parameter **kwargs hanya boleh dideklarasikan sekali");
      }

      let defaultValue = null;
      let hasDefaultValue = false;

      if (peek()?.type === "OPERATOR" && peek().value === "=") {
        advance();
        defaultValue = parseExpression();
        hasDefaultValue = true;
      }

      if (paramType === "variadic" && hasDefaultValue) {
        throw new Error("Parameter *args tidak boleh memiliki nilai default");
      }

      if (paramType === "keyword_variadic" && hasDefaultValue) {
        throw new Error(
          "Parameter **kwargs tidak boleh memiliki nilai default",
        );
      }

      if (paramType === "variadic") {
        // *args boleh setelah parameter default
      } else if (hasDefaultValue) {
        hasDefault = true;
      } else if (hasDefault) {
        throw new Error(
          "Parameter wajib tidak boleh setelah parameter default",
        );
      }

      params.push({
        name: paramName,
        defaultValue,
        hasDefault: hasDefaultValue,
        paramType,
      });

      if (!match("COMMA")) {
        break;
      }
    }
    const requiredParams = params.filter(
      (param) => param.defaultValue === null,
    ).length;

    functions.set(name.value, {
      params: params.map((param) => ({
        name: param.name,
        hasDefault: param.hasDefault,
        paramType: param.paramType,
      })),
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

  function parseGlobalStatement() {
    advance();

    const names = [];

    names.push(consumeIdentifier("Nama variabel global diperlukan").value);

    while (match("COMMA")) {
      names.push(consumeIdentifier("Nama variabel global diperlukan").value);
    }

    match("NEWLINE");

    return {
      type: "GlobalStatement",
      names,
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

    const variable = consumeIdentifier("Nama variabel diperlukan");

    const keyword = consume("KEYWORD", "Keyword 'dalam' diperlukan");

    if (keyword.value !== "in") {
      throw new Error("Keyword 'dalam' diperlukan setelah nama variabel");
    }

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
    let target;

    if (peek()?.type === "KEYWORD" && peek().value === "self") {
      target = {
        type: "Identifier",
        name: advance().value,
      };
    } else {
      target = {
        type: "Identifier",
        name: consumeIdentifier("Nama variabel diperlukan").value,
      };
    }

    while (match("DOT")) {
      const property = consume(
        "IDENTIFIER",
        "Nama atribut diperlukan setelah titik",
      );

      target = {
        type: "MemberExpression",
        object: target,
        property: property.value,
      };
    }

    const operator = consume("OPERATOR", "Operator assignment diperlukan");

    if (target.type === "Identifier" && constants.has(target.name)) {
      throw new Error(`Konstanta '${target.name}' tidak dapat diubah`);
    }

    const value = parseExpression();
    match("NEWLINE");

    return {
      type: "AssignmentStatement",
      target,
      operator: operator.value,
      value,
    };
  }

  function parseBlock() {
    consume("NEWLINE", "Baris baru diperlukan");
    consume("INDENT", "Indentasi diperlukan");

    const body = [];

    while (peek() && peek().type !== "DEDENT") {
      if (match("NEWLINE")) continue;

      const start = current;

      try {
        body.push(parseStatement());
      } catch (error) {
        reportError(error, tokens[start]);
        synchronize();

        // Mencegah parser terjebak pada token yang sama.
        if (current === start && peek()?.type !== "DEDENT") {
          advance();
        }
      }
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

    // atau_jika
    if (peek()?.type === "KEYWORD" && peek().value === "elif") {
      alternate = parseIfStatement();
    }

    // selain_itu
    else if (peek()?.type === "KEYWORD" && peek().value === "else") {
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
    const declaration = advance();
    const isConstant = declaration.value === "CONST";

    const name = validateIdentifier(advance(), "variabel biasa");

    const operator = consume("OPERATOR", "Operator '=' diperlukan");

    if (operator.value !== "=") {
      throw new Error("Deklarasi variabel harus menggunakan '='");
    }

    if (isConstant && constants.has(name.value)) {
      throw new Error(`Konstanta '${name.value}' sudah dideklarasikan`);
    }

    const value = parseExpression();

    if (isConstant) {
      constants.add(name.value);
    }

    match("NEWLINE");

    return {
      type: "VariableDeclaration",
      name: name.value,
      value,
      isConstant,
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
      is: 3,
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
      (peek()?.type === "KEYWORD" && ["and", "or", "is"].includes(peek().value))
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
    const nextToken = peek();

    if (nextToken?.type === "NEWLINE" || nextToken?.type === "DEDENT") {
      throw new Error("Ekspresi tidak lengkap");
    }

    const token = advance();

    if (!token) {
      throw new Error("Ekspresi tidak lengkap");
    }

    let expression;

    if (token.type === "NUMBER") {
      expression = {
        type: "Literal",
        value: Number(token.value),
      };
    } else if (token.type === "STRING") {
      expression = {
        type: "Literal",
        value: token.value.slice(1, -1),
      };
    } else if (token.type === "KEYWORD" && token.value === "True") {
      expression = { type: "Literal", value: true };
    } else if (token.type === "KEYWORD" && token.value === "False") {
      expression = { type: "Literal", value: false };
    } else if (token.type === "KEYWORD" && token.value === "None") {
      expression = { type: "Literal", value: null };
    } else if (token.type === "KEYWORD" && token.value === "lambda") {
      const params = [];

      while (peek()?.type !== "COLON") {
        if (!peek()) {
          throw new Error("Tanda ':' diperlukan setelah parameter lambda");
        }

        params.push(
          consumeIdentifier("Nama parameter lambda diperlukan").value,
        );

        if (!match("COMMA")) break;
      }

      consume("COLON", "Tanda ':' diperlukan setelah parameter lambda");

      const body = parseExpression();

      expression = {
        type: "LambdaExpression",
        params,
        body,
      };
    } else if (token.type === "KEYWORD" && token.value === "not") {
      return {
        type: "UnaryExpression",
        operator: "not",
        argument: parsePrimary(),
      };
    } else if (token.type === "OPERATOR" && token.value === "-") {
      return {
        type: "UnaryExpression",
        operator: "-",
        argument: parsePrimary(),
      };
    } else if (token.type === "IDENTIFIER" || token.type === "KEYWORD") {
      expression = {
        type: "Identifier",
        name: token.value,
      };
    } else if (token.type === "LPAREN") {
      expression = parseExpression();
      consume("RPAREN", "Kurung ')' tidak ditemukan");
    } else if (token.type === "LBRACKET") {
      const elements = [];

      while (peek()?.type !== "RBRACKET") {
        if (!peek()) {
          throw new Error("Kurung ']' tidak ditemukan");
        }

        elements.push(parseExpression());

        if (!match("COMMA")) break;
      }

      consume("RBRACKET", "Kurung ']' tidak ditemukan");

      expression = {
        type: "ArrayExpression",
        elements,
      };
    } else {
      throw new Error(`Ekspresi tidak dikenal: ${token.value}`);
    }

    // Attribute access dan function call
    while (true) {
      // Contoh: objek.nama
      if (match("DOT")) {
        const property = consume(
          "IDENTIFIER",
          "Nama atribut diperlukan setelah titik",
        );

        expression = {
          type: "MemberExpression",
          object: expression,
          property: property.value,
        };

        continue;
      }

      // Contoh: cetak() atau objek.method()
      if (match("LPAREN")) {
        const args = [];

        while (peek()?.type !== "RPAREN") {
          if (!peek()) {
            throw new Error("Kurung ')' tidak ditemukan");
          }

          let argument;

          // Named argument: nama=nilai
          if (
            peek()?.type === "IDENTIFIER" &&
            tokens[current + 1]?.type === "OPERATOR" &&
            tokens[current + 1]?.value === "="
          ) {
            const name = advance().value;
            advance();

            argument = {
              type: "NamedArgument",
              name,
              value: parseExpression(),
            };
          } else {
            argument = parseExpression();
          }

          args.push(argument);

          if (!match("COMMA")) break;
        }

        consume("RPAREN", "Kurung ')' tidak ditemukan");

        // Validasi named arguments
        if (expression.type === "Identifier") {
          const functionInfo = functions.get(expression.name);

          if (functionInfo) {
            const params = functionInfo.params;
            const providedNames = new Set();
            let positionalCount = 0;
            let hasNamed = false;

            for (const arg of args) {
              if (arg.type === "NamedArgument") {
                hasNamed = true;

                if (providedNames.has(arg.name)) {
                  throw new Error(
                    `Argumen '${arg.name}' diberikan lebih dari sekali`,
                  );
                }

                const targetParam = params.find(
                  (param) => param.name === arg.name,
                );

                if (!targetParam || targetParam.paramType === "variadic") {
                  throw new Error(
                    `Fungsi '${expression.name}' tidak memiliki parameter '${arg.name}'`,
                  );
                }

                providedNames.add(arg.name);
              } else {
                if (hasNamed) {
                  throw new Error(
                    "Argumen positional tidak boleh setelah named argument",
                  );
                }

                positionalCount++;
              }
            }

            const variadicParam = params.find(
              (param) => param.paramType === "variadic",
            );

            const normalParams = params.filter(
              (param) => param.paramType !== "variadic",
            );

            if (!variadicParam && positionalCount > normalParams.length) {
              throw new Error(
                `Fungsi '${expression.name}' menerima maksimal ${params.length} argumen positional`,
              );
            }

            for (
              let i = 0;
              i < Math.min(positionalCount, normalParams.length);
              i++
            ) {
              if (providedNames.has(normalParams[i].name)) {
                throw new Error(
                  `Parameter '${normalParams[i].name}' diberikan lebih dari sekali`,
                );
              }

              providedNames.add(normalParams[i].name);
            }

            for (const param of params) {
              if (
                param.paramType !== "variadic" &&
                !param.hasDefault &&
                !providedNames.has(param.name)
              ) {
                throw new Error(
                  `Parameter wajib '${param.name}' belum diberikan`,
                );
              }
            }
          }
        }

        expression = {
          type: "CallExpression",
          callee: expression,
          args,
        };

        continue;
      }

      break;
    }

    return expression;
  }

  // Entry point expression
  function parseExpression() {
    return parseBinaryExpression();
  }

  // Program
  const body = [];

  while (current < tokens.length) {
    if (match("NEWLINE")) continue;

    const start = current;

    try {
      body.push(parseStatement());
    } catch (error) {
      reportError(error, tokens[start]);
      synchronize();

      if (current === start && peek()?.type !== "DEDENT") {
        advance();
      }
    }
  }
  return {
    type: "Program",
    body,
  };
}
