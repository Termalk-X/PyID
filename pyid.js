#!/usr/bin/env node

import fs from "node:fs";
import { compile } from "./src/compiler.js";
import { runPython } from "./src/runner.js";

const filename = process.argv[2];

if (!filename) {
  console.error("Penggunaan: pyid <file.pyid>");
  process.exit(1);
}

if (!fs.existsSync(filename)) {
  console.error(`File tidak ditemukan: ${filename}`);
  process.exit(1);
}

if (!filename.endsWith(".pyid")) {
  console.error("File harus menggunakan ekstensi .pyid");
  process.exit(1);
}

try {
  const source = fs.readFileSync(filename, "utf8");
  const pythonCode = compile(source);

  runPython(pythonCode);
} catch (error) {
  console.error(`PyID Error: ${error.message}`);
  process.exit(1);
}