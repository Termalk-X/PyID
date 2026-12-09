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

// Menjalankan perintah sistem.
function runCommand(command, commandArgs, cwd = projectRoot) {
  const result = spawnSync(command, commandArgs, {
    cwd,
    encoding: "utf8",
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(
      (result.stderr || result.stdout || `${command} gagal`).trim(),
    );
  }

  return result.stdout.trim();
}

// Menampilkan bantuan.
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

// Menampilkan versi.
function showVersion() {
  console.log(`PyID v${packageData.version}`);
}

// Memperbarui PyID.
function updatePyID() {
  const home = path.dirname(projectRoot);

  const project = path.join(home, "PyID");
  const backup = path.join(home, "backupdate");

  const oldProject = path.join(
    home,
    `PyID-backup-${process.pid}`,
  );

  const repository = "https://github.com/Termalk-X/PyID.git";

  let oldMoved = false;
  let backupCreated = false;

  try {
    console.log("PyID Updater");
    console.log("==============================");

    // Pastikan lokasi instalasi benar.
    if (path.resolve(projectRoot) !== path.resolve(project)) {
      throw new Error("Direktori instalasi harus berada di ~/PyID.");
    }

    if (!fs.existsSync(project)) {
      throw new Error("Direktori PyID tidak ditemukan.");
    }

    // Siapkan direktori backup.
    console.log("Membackup file PyID...");

    fs.mkdirSync(backup, { recursive: true });

    // Jangan menimpa backup lama.
    if (fs.readdirSync(backup).length > 0) {
      throw new Error(
        "Direktori backupdate tidak kosong. Amankan isinya terlebih dahulu.",
      );
    }

    // Cari file .pyid di direktori utama.
    const pyidFiles = fs.readdirSync(project)
      .filter((file) => file.endsWith(".pyid"));

    // Pindahkan file .pyid ke backup.
    for (const file of pyidFiles) {
      fs.renameSync(
        path.join(project, file),
        path.join(backup, file),
      );

      backupCreated = true;
    }

    // Pastikan lokasi backup repository belum digunakan.
    if (fs.existsSync(oldProject)) {
      throw new Error(
        `Direktori backup repository sudah tersedia: ${oldProject}`,
      );
    }

    // Simpan repository lama untuk rollback.
    console.log("Mengamankan repository lama...");

    fs.renameSync(project, oldProject);
    oldMoved = true;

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
        "PyID",
      ],
      home,
    );

    // Pulihkan file .pyid.
    console.log("Memulihkan file PyID...");

    for (const file of fs.readdirSync(backup)) {
      const source = path.join(backup, file);
      const destination = path.join(project, file);

      if (!fs.statSync(source).isFile()) {
        throw new Error(`File backup tidak valid: ${file}`);
      }

      if (fs.existsSync(destination)) {
        throw new Error(
          `File ${file} sudah ada di repository terbaru.`,
        );
      }

      // Copy agar backup tetap tersedia selama proses update.
      fs.copyFileSync(source, destination);
    }

    // Install dependensi.
    console.log("Menginstall dependensi...");

    runCommand("npm", ["install"], project);

    // Hubungkan CLI secara global.
    console.log("Menghubungkan CLI...");

    runCommand("npm", ["link"], project);

    // Baca informasi package terbaru.
    const newPackage = JSON.parse(
      fs.readFileSync(
        path.join(project, "package.json"),
        "utf8",
      ),
    );

    // Verifikasi instalasi.
    console.log("Memverifikasi instalasi...");

    const version = runCommand(
      "pyindo",
      ["--version"],
      project,
    );

    if (version !== `PyID v${newPackage.version}`) {
      throw new Error(
        "Verifikasi versi CLI gagal.\n" +
        `Diharapkan: PyID v${newPackage.version}\n` +
        `Ditemukan: ${version}`,
      );
    }

    // Update berhasil.
    packageData = newPackage;

    console.log("==============================");
    console.log("PyID berhasil diperbarui!");
    console.log(`Versi sekarang: ${packageData.version}`);
    console.log("==============================");

    // Bersihkan backup setelah update berhasil.
    try {
      fs.rmSync(backup, {
        recursive: true,
        force: true,
      });

      fs.rmSync(oldProject, {
        recursive: true,
        force: true,
      });

      console.log("Backup berhasil dibersihkan.");
    } catch (cleanupError) {
      console.error(
        `Peringatan: Backup belum berhasil dibersihkan: ${cleanupError.message}`,
      );
    }

  } catch (error) {
    console.error(`PyID Update Error: ${error.message}`);

    console.log("Memulai pemulihan...");

    try {
      // Hapus repository baru yang gagal.
      if (oldMoved && fs.existsSync(project)) {
        fs.rmSync(project, {
          recursive: true,
          force: true,
        });
      }

      // Pulihkan repository lama.
      if (oldMoved && fs.existsSync(oldProject)) {
        fs.renameSync(oldProject, project);
      }

      // Pulihkan file .pyid dari backup.
      if (fs.existsSync(backup) && fs.existsSync(project)) {
        for (const file of fs.readdirSync(backup)) {
          const source = path.join(backup, file);
          const destination = path.join(project, file);

          if (fs.existsSync(destination)) {
            throw new Error(
              `Tidak dapat memulihkan ${file}: file tujuan sudah ada.`,
            );
          }

          fs.renameSync(source, destination);
        }

        fs.rmSync(backup, {
          recursive: true,
          force: true,
        });
      }

      console.log("Repository lama berhasil dipulihkan.");

    } catch (rollbackError) {
      console.error(`Rollback Error: ${rollbackError.message}`);

      console.error(`Backup repository: ${oldProject}`);
      console.error(`Backup file PyID: ${backup}`);

      console.error(
        "Jangan hapus direktori backup tersebut secara manual sebelum pemulihan selesai.",
      );
    }

    process.exitCode = 1;
  }
}

// Fungsi utama CLI.
function main() {
  if (
    args.length === 0 ||
    args[0] === "--help" ||
    args[0] === "-h"
  ) {
    showHelp();
    return;
  }

  if (args[0] === "--version" || args[0] === "-v") {
    showVersion();
    return;
  }

  // Diagnostic.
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

  // Update.
  if (args[0] === "update") {
    if (args.length !== 1) {
      console.error("PyID Error: Format perintah update tidak valid.");
      process.exitCode = 1;
      return;
    }

    updatePyID();
    return;
  }

  // Compile atau jalankan file.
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

  if (
    !fs.existsSync(filename) ||
    !fs.statSync(filename).isFile()
  ) {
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
        outputFile ||
        `${path.basename(filename, ".pyid")}.py`;

      fs.writeFileSync(destination, pythonCode, "utf8");

      console.log(
        `PyID: Berhasil di-compile ke ${destination}`,
      );

      return;
    }

    runPython(pythonCode);

  } catch (error) {
    console.error(`PyID Error: ${error.message}`);
    process.exitCode = 1;
  }
}

main();
