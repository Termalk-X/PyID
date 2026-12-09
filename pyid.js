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
  const repository = "https://github.com/Termalk-X/PyID.git";

  const parentDirectory = path.dirname(projectRoot);
  const folderName = path.basename(projectRoot);

  const tempDirectory = path.join(
    parentDirectory,
    `${folderName}-update-${process.pid}`,
  );

  const backupDirectory = path.join(
    parentDirectory,
    `${folderName}-backup-${process.pid}`,
  );

  let oldMoved = false;
  let newInstalled = false;

  try {
    console.log("PyID Updater");
    console.log("==============================");

    // Pastikan lokasi merupakan repository Git.
    const gitRoot = runGit(["rev-parse", "--show-toplevel"]);

    if (path.resolve(gitRoot) !== path.resolve(projectRoot)) {
      throw new Error("Lokasi repository tidak sesuai.");
    }

    // Pastikan remote berasal dari repository resmi.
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

    // Lindungi perubahan lokal.
    const changes = runGit(["status", "--porcelain", "--untracked-files=all"]);

    if (changes) {
      throw new Error(
        "Ada perubahan lokal yang belum disimpan.\n" +
          "Simpan atau backup perubahan tersebut sebelum update.",
      );
    }

    // Pastikan direktori sementara belum digunakan.
    if (fs.existsSync(tempDirectory) || fs.existsSync(backupDirectory)) {
      throw new Error("Direktori sementara updater sudah tersedia.");
    }

    console.log("Membackup file PyID...");

    // Clone repository terbaru.
    console.log("Mengunduh repository terbaru...");

    runCommand(
      "git",
      [
        "clone",
        "--branch",
        "main",
        "--single-branch",
        repository,
        tempDirectory,
      ],
      parentDirectory,
    );

    // Pulihkan seluruh file .pyid di direktori utama.
    const pyidFiles = fs
      .readdirSync(projectRoot, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".pyid"));

    for (const file of pyidFiles) {
      fs.copyFileSync(
        path.join(projectRoot, file.name),
        path.join(tempDirectory, file.name),
      );
    }

    console.log("File PyID berhasil dipulihkan.");

    // Simpan instalasi lama.
    fs.renameSync(projectRoot, backupDirectory);
    oldMoved = true;

    // Pasang repository baru.
    fs.renameSync(tempDirectory, projectRoot);
    newInstalled = true;

    console.log("Menyiapkan dependensi...");

    // Install dependensi.
    runCommand("npm", ["install"]);

    // Hubungkan CLI secara global.
    runCommand("npm", ["link"]);

    console.log("Memverifikasi instalasi...");

    // Verifikasi CLI.
    const version = runCommand("pyindo", ["--version"]);

    // Baca versi package terbaru.
    packageData = JSON.parse(fs.readFileSync(packagePath, "utf8"));

    if (version !== `PyID v${packageData.version}`) {
      throw new Error(
        "Verifikasi versi CLI gagal.\n" +
          `Diharapkan: PyID v${packageData.version}\n` +
          `Ditemukan: ${version}`,
      );
    }

    // Semua proses berhasil.
    fs.rmSync(backupDirectory, {
      recursive: true,
      force: true,
    });

    console.log("==============================");
    console.log("PyID berhasil diperbarui!");
    console.log(`Versi sekarang: ${packageData.version}`);
    console.log("==============================");
  } catch (error) {
    console.error(`PyID Update Error: ${error.message}`);

    // Bersihkan clone sementara jika belum dipasang.
    if (fs.existsSync(tempDirectory)) {
      fs.rmSync(tempDirectory, {
        recursive: true,
        force: true,
      });
    }

    // Pulihkan instalasi lama jika proses penggantian gagal.
    if (oldMoved) {
      try {
        if (newInstalled && fs.existsSync(projectRoot)) {
          fs.rmSync(projectRoot, {
            recursive: true,
            force: true,
          });
        }

        if (fs.existsSync(backupDirectory)) {
          fs.renameSync(backupDirectory, projectRoot);
        }

        console.log("Instalasi lama berhasil dipulihkan.");
      } catch (rollbackError) {
        console.error(`Rollback Error: ${rollbackError.message}`);
        console.error(`Backup lama masih tersedia di: ${backupDirectory}`);
      }
    }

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
