// The public tree: design, specs and plans stay local (docs/ is not tracked).
// Reads git only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const root = new URL("../", import.meta.url).pathname;
const git = (...a) => spawnSync("git", a, { cwd: root, encoding: "utf8" });
const tracked = () => git("ls-files", "-z").stdout.split("\0").filter(Boolean);

test("no tracked file is under docs/, and git ignores docs/", () => {
  assert.deepEqual(tracked().filter((f) => f.startsWith("docs/")), []);
  assert.equal(git("check-ignore", "-q", "docs/specs/any.md").status, 0, "docs/ is ignored");
});
