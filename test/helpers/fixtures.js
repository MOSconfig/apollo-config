// Temp folders and executable stubs.
// Temp dirs live under realpath(/tmp) as apollo-test.*; cleanup goes through safe_rm only.
import { mkdtempSync, mkdirSync, writeFileSync, chmodSync, realpathSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const SAFE_RM = join(dirname(fileURLToPath(import.meta.url)), "safe-rm.sh");
const BASE = realpathSync("/tmp");

export function tempDir() {
  const dir = mkdtempSync(join(BASE, "apollo-test."));
  if (!dir || !dir.startsWith(`${BASE}/apollo-test.`)) throw new Error(`mktemp failed: ${dir}`);
  const cleanup = () => {
    const r = spawnSync("bash", ["-c", '. "$1" && safe_rm "$2"', "_", SAFE_RM, dir], {
      cwd: "/", encoding: "utf8", env: { ...process.env, SAFE_RM_BASE: BASE },
    });
    if (r.status !== 0) throw new Error(`safe_rm failed: ${r.stderr}`);
  };
  return { dir, cleanup };
}

export function stubBin(dir, name, body) {
  mkdirSync(dir, { recursive: true });
  const p = join(dir, name);
  writeFileSync(p, `#!/bin/sh\n${body}\n`);
  chmodSync(p, 0o755);
  return p;
}
