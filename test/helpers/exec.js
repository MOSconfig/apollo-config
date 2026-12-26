// Runs a program and waits for it.
import { spawnSync } from "node:child_process";

export function realExec(cmd, args = [], { cwd, env } = {}) {
  const r = spawnSync(cmd, args, { cwd, env, encoding: "utf8" });
  if (r.error) return { code: 127, stdout: "", stderr: String(r.error.message) };
  return { code: r.status ?? 128, stdout: r.stdout, stderr: r.stderr };
}
