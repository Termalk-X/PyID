#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { compile } from "./src/compiler.js";
import { diagnose } from "./src/diagnostic-parser.js";
import { runPython } from "./src/runner.js";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const packagePath = path.join(projectRoot, "package.json");

let packageData = JSON.parse(fs.readFileSync(packagePath, "utf8"));

const args = process.argv.slice(2);

function runGit(gitArgs) {
  const result = spawnSync("git", gitArgs, {
    cwd: projectRoot,
    encoding: "utf8",
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(
      (result.stderr || result.stdout || "Git command gagal").trim(),
    );
  }

  return result.stdout.trim();
}

function showHelp() {
  console.log(`
PyID CLI v${packageData.version}

Penggunaan:
  pyindo <file.pyid>
  pyindo --compile <file.pyid> [-o output.py]
  pyindo update

Opsi:
  -v, --version    Menampilkan versi PyID
  -h, --help       Menampilkan bantuan
  --compile        Compile PyID tanpa menjalankan Python
  -o <file>        Menentukan nama file output
  update           Memperbarui PyID dari GitHub

Contoh:
  pyindo main.pyid
  pyindo --compile main.pyid
  pyindo --compile main.pyid -o hasil.py
  pyindo update
`);
}

function showVersion() {
  console.log(`PyID v${packageData.version}`);
}

function updatePyID() {
  try {
    console.log("PyID Updater");
    console.log("==============================");

    // Pastikan direktori merupakan repository Git.
    const gitRoot = runGit(["rev-parse", "--show-toplevel"]);

    if (path.resolve(gitRoot) !== path.resolve(projectRoot)) {
      throw new Error("Lokasi repository tidak sesuai.");
    }

    // Pastikan menggunakan branch main.
    const branch = runGit(["branch", "--show-current"]);

    if (branch !== "main") {
      throw new Error(
        `Branch saat ini '${branch}'. Updater membutuhkan branch main.`,
      );
    }

    // Pastikan remote berasal dari repository resmi PyID.
    const remote = runGit(["remote", "get-url", "origin"])
      .replace(/\.git$/i, "")
      .toLowerCase();

    const allowedRemotes = [
      "https://github.com/termalk-x/pyid",
      "git@github.com:termalk-x/pyid",
      "ssh://git@github.com/termalk-x/pyid",
    ];

    if (!allowedRemotes.includes(remote)) {
      throw new Error("Remote origin bukan repository resmi PyID.");
    }

    // Jangan menimpa perubahan lokal.
    const changes = runGit(["status", "--porcelain", "--untracked-files=all"]);

    if (changes) {
      throw new Error(
        "Ada perubahan lokal yang belum disimpan.\n" +
          "Simpan atau backup perubahan tersebut sebelum update.",
      );
    }

    console.log("Memeriksa pembaruan GitHub...");

    runGit(["fetch", "origin"]);

    const currentCommit = runGit(["rev-parse", "HEAD"]);

    const latestCommit = runGit(["rev-parse", "--verify", "origin/main"]);

    if (currentCommit === latestCommit) {
      console.log("PyID sudah menggunakan versi terbaru.");
      return;
    }

    // Pastikan update dapat dilakukan dengan fast-forward.
    const ancestor = spawnSync(
      "git",
      ["merge-base", "--is-ancestor", "HEAD", "origin/main"],
      {
        cwd: projectRoot,
        encoding: "utf8",
      },
    );

    if (ancestor.error) {
      throw ancestor.error;
    }

    if (ancestor.status !== 0) {
      throw new Error(
        "Riwayat lokal berbeda dari GitHub.\n" +
          "Update dibatalkan untuk melindungi kode lokal.",
      );
    }

    console.log("Pembaruan ditemukan!");
    console.log("Mengunduh dan menerapkan pembaruan...");

    runGit(["merge", "--ff-only", "origin/main"]);

    // Baca ulang versi setelah update.
    packageData = JSON.parse(fs.readFileSync(packagePath, "utf8"));

    console.log("==============================");
    console.log("PyID berhasil diperbarui!");
    console.log(`Versi sekarang: ${packageData.version}`);
    console.log("==============================");
  } catch (error) {
    console.error(`PyID Update Error: ${error.message}`);
    process.exitCode = 1;
  }
}

function main() {
  if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
    showHelp();
    return;
  }

  if (args[0] === "--version" || args[0] === "-v") {
    showVersion();
    return;
  }

  if (args[0] === "--diagnostic") {
    const jsonOutput = args[1] === "--json";
    const filename = jsonOutput ? args[2] : args[1];

    if (
      args.length !== (jsonOutput ? 3 : 2) ||
      !filename ||
      !filename.endsWith(".pyid") ||
      !fs.existsSync(filename) ||
      !fs.statSync(filename).isFile()
    ) {
      console.error("PyID Error: File diagnostic tidak valid.");
      process.exitCode = 1;
      return;
    }

    try {
      const source = fs.readFileSync(filename, "utf8");
      const errors = diagnose(source);

      if (jsonOutput) {
        console.log(JSON.stringify(errors));
        return;
      }

      if (errors.length === 0) {
        console.log("PyID Diagnostic");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("Tidak ditemukan error.");
        return;
      }

      console.log("\nPyID Diagnostic");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log(`Ditemukan ${errors.length} error:\n`);

      for (const error of errors) {
        console.log(`[ERROR] Baris ${error.line}`);
        console.log(`  ${error.message}\n`);
      }

      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log(`Total: ${errors.length} error`);
    } catch (error) {
      console.error(`PyID Diagnostic Error: ${error.message}`);
      process.exitCode = 1;
    }

    return;
  }

  if (args[0] === "update") {
    if (args.length !== 1) {
      console.error("PyID Error: Format perintah update tidak valid.");
      process.exitCode = 1;
      return;
    }

    updatePyID();
    return;
  }

  const isCompile = args[0] === "--compile";
  const filename = isCompile ? args[1] : args[0];

  if (!filename || filename.startsWith("-")) {
    console.error("PyID Error: File input tidak diberikan.");
    process.exitCode = 1;
    return;
  }

  if (!filename.endsWith(".pyid")) {
    console.error("PyID Error: File harus menggunakan ekstensi .pyid");
    process.exitCode = 1;
    return;
  }

  if (!fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
    console.error(`PyID Error: File tidak ditemukan: ${filename}`);
    process.exitCode = 1;
    return;
  }

  let outputFile = null;

  if (isCompile) {
    const outputIndex = args.indexOf("-o");

    if (outputIndex !== -1) {
      outputFile = args[outputIndex + 1];

      if (!outputFile || outputFile.startsWith("-")) {
        console.error("PyID Error: Nama file output tidak diberikan.");
        process.exitCode = 1;
        return;
      }

      if (args.length !== 4 || outputIndex !== 2) {
        console.error("PyID Error: Format opsi -o tidak valid.");
        process.exitCode = 1;
        return;
      }
    } else if (args.length !== 2) {
      console.error("PyID Error: Argumen tidak valid.");
      process.exitCode = 1;
      return;
    }
  } else if (args.length !== 1) {
    console.error("PyID Error: Terlalu banyak argumen.");
    process.exitCode = 1;
    return;
  }

  try {
    const source = fs.readFileSync(filename, "utf8");
    const pythonCode = compile(source);

    if (isCompile) {
      const destination =
        outputFile || `${path.basename(filename, ".pyid")}.py`;

      fs.writeFileSync(destination, pythonCode, "utf8");
      console.log(`PyID: Berhasil di-compile ke ${destination}`);
      return;
    }

    runPython(pythonCode);
  } catch (error) {
    console.error(`PyID Error: ${error.message}`);
    process.exitCode = 1;
  }
}

main();
