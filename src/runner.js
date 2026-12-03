import { spawnSync } from "node:child_process";

export function runPython(code) {
  const result = spawnSync("python3", ["-c", code], {
    encoding: "utf8"
  });

  if (result.error) {
    throw result.error;
  }

  if (result.stderr) {
    console.error(result.stderr);
  }

  if (result.status !== 0) {
    throw new Error(`Python exited with code ${result.status}`);
  }

  process.stdout.write(result.stdout);
}