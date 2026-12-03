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

    case "CallExpression":
      return `${node.callee}(${node.args.map(emit).join(", ")})`;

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
      return `${node.name} ${node.operator} ${emit(node.value)}`;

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
    default:
      throw new Error(`Node tidak dikenal: ${node.type}`);
  }
}
