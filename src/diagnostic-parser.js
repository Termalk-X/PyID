import { tokenize } from "./tokenizer.js";
import { parse } from "./parser.js";

export function diagnose(source) {
  const errors = [];

  let tokens;

  // Tahap tokenizer
  const tokenizerErrors = [];

  try {
    tokens = tokenize(source, {
      diagnostics: tokenizerErrors,
    });
  } catch (error) {
    tokenizerErrors.push({
      message: error.message,
      line: Number(error.message.match(/baris\s+(\d+)/i)?.[1] ?? 1),
      severity: "error",
      source: "PyID Tokenizer",
    });
  }

  if (tokenizerErrors.length > 0) {
    return tokenizerErrors;
  }

  // Tahap parser
  try {
    parse(tokens, { diagnostics: errors });
  } catch (error) {
    errors.push({
      message: error.message,
      line: error.line ?? 1,
      severity: "error",
      source: "PyID Parser",
    });
  }

  return errors;
}
