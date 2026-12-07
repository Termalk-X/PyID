const indent = (code) =>
  code
    .split("\n")
    .map((line) => "    " + line)
    .join("\n");

export function emit(node) {
  switch (node.type) {
    case "Program":
      return node.body.map(emit).join("\n");

    case "VariableDeclaration":
      return `${node.name} = ${emit(node.value)}`;

    case "ExpressionStatement":
      return emit(node.expression);

    case "Literal":
      if (node.value === true) return "True";
      if (node.value === false) return "False";
      if (node.value === null) return "None";
      return JSON.stringify(node.value);

    case "Identifier":
      return node.name;

    case "UnaryExpression":
      return `${node.operator}${emit(node.argument)}`;

    case "BinaryExpression":
      return `${emit(node.left)} ${node.operator} ${emit(node.right)}`;

    case "CallExpression": {
      const callee =
        typeof node.callee === "string" ? node.callee : emit(node.callee);

      return `${callee}(${node.args.map(emit).join(", ")})`;
    }

    case "MemberExpression":
      return `${emit(node.object)}.${node.property}`;

    case "IfStatement": {
      const indent = (code) =>
        code
          .split("\n")
          .map((line) => "    " + line)
          .join("\n");

      let output =
        `if ${emit(node.condition)}:\n` +
        indent(node.consequent.map(emit).join("\n"));

      if (node.alternate) {
        if (node.alternate.type === "IfStatement") {
          output += "\n" + emit(node.alternate).replace(/^if /, "elif ");
        } else {
          output += "\nelse:\n" + indent(node.alternate.map(emit).join("\n"));
        }
      }

      return output;
    }
    case "WhileStatement": {
      const indent = (code) =>
        code
          .split("\n")
          .map((line) => "    " + line)
          .join("\n");

      const body = node.body.map(emit).join("\n");

      return `while ${emit(node.condition)}:\n${indent(body)}`;
    }
    case "AssignmentStatement":
      return `${emit(node.target)} ${node.operator} ${emit(node.value)}`;

    case "ArrayExpression":
      return `[${node.elements.map(emit).join(", ")}]`;

    case "ForStatement": {
      const indent = (code) =>
        code
          .split("\n")
          .map((line) => "    " + line)
          .join("\n");

      const body = node.body.map(emit).join("\n");

      return `for ${node.variable} in ${emit(node.iterable)}:\n${indent(body)}`;
    }

    case "BreakStatement":
      return "break";

    case "ContinueStatement":
      return "continue";

    case "FunctionDeclaration": {
      const params = node.params
        .map((param) => {
          // Kompatibilitas dengan AST parameter versi lama
          if (typeof param === "string") {
            return param;
          }

          if (param.paramType === "variadic") {
            return `*${param.name}`;
          }

          if (param.defaultValue !== null) {
            return `${param.name}=${emit(param.defaultValue)}`;
          }

          return param.name;

        })
        .join(", ");

      const body = node.body.map(emit).join("\n");

      return `def ${node.name}(${params}):\n${indent(body)}`;
    }
    case "ReturnStatement":
      return `return ${emit(node.argument)}`;
    case "GlobalStatement":
      return `global ${node.names.join(", ")}`;
    case "NonlocalStatement":
      return `nonlocal ${node.names.join(", ")}`;
    case "DeleteStatement":
      return `del ${node.names.join(", ")}`;
    case "MatchStatement": {
      const cases = node.cases
        .map((item) => {
          const body = item.body.map(emit).join("\n");

          return `case ${emit(item.pattern)}:\n${indent(body)}`;
        })
        .join("\n");

      return `match ${emit(node.subject)}:\n${indent(cases)}`;
    }
    case "PassStatement":
      return "pass";
    case "TryStatement": {
      let output = `try:\n${indent(node.body.map(emit).join("\n"))}`;

      // Blok kecuali
      for (const handler of node.handlers) {
        let header = "except";

        if (handler.exceptionType) {
          header += ` ${emit(handler.exceptionType)}`;
        }

        if (handler.alias) {
          header += ` as ${handler.alias}`;
        }

        output += `\n${header}:\n` + indent(handler.body.map(emit).join("\n"));
      }

      // Blok akhirnya
      if (node.finalBody) {
        output += `\nfinally:\n` + indent(node.finalBody.map(emit).join("\n"));
      }

      return output;
    }
    case "RaiseStatement":
      return `raise ${emit(node.exception)}`;
    case "AssertStatement":
      return node.message
        ? `assert ${emit(node.condition)}, ${emit(node.message)}`
        : `assert ${emit(node.condition)}`;
    case "WithStatement": {
      const alias = node.alias ? ` as ${node.alias}` : "";

      const body = node.body.map(emit).join("\n");

      return `with ${emit(node.context)}${alias}:\n${indent(body)}`;
    }
    case "YieldStatement":
      return `yield ${emit(node.argument)}`;
    case "LambdaExpression":
      return `lambda ${node.params.join(", ")}: ${emit(node.body)}`;
    case "ClassDeclaration": {
      const parent = node.parent ? `(${emit(node.parent)})` : "";

      const body = node.body.map(emit).join("\n");

      return `class ${node.name}${parent}:\n${indent(body)}`;
    }
    case "DecoratedFunctionDeclaration": {
      const decorators = node.decorators
        .map((decorator) => `@${decorator}`)
        .join("\n");

      return `${decorators}\n${emit(node.declaration)}`;
    }
    case "ImportStatement":
      return `import ${node.imports
        .map((item) =>
          item.alias ? `${item.name} as ${item.alias}` : item.name,
        )
        .join(", ")}`;

    case "FromImportStatement":
      return `from ${node.module} import ${node.imports
        .map((item) =>
          item.alias ? `${item.name} as ${item.alias}` : item.name,
        )
        .join(", ")}`;
    case "NamedArgument":
      return `${node.name}=${emit(node.value)}`;
    default:
      throw new Error(`Node tidak dikenal: ${node.type}`);
  }
}
