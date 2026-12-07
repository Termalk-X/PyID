import { tokenize } from "./tokenizer.js";
import { parse } from "./parser.js";
import { emit } from "./emitter.js";

export function compile(source) {
  const tokens = tokenize(source);
  const ast = parse(tokens);
  const pythonCode = emit(ast);

  return pythonCode;
}
