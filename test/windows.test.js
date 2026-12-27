// Windows support: the Windows keymap (user/keys.windows.json) and the PowerShell hook (agent/herdr-context.ps1).
// Paths go through fileURLToPath, so this file also runs on Windows.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, writeFileSync, chmodSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { isDeepStrictEqual } from "node:util";

const root = fileURLToPath(new URL("../", import.meta.url));
const json = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

// ---- Windows keymap ----

// SonicTerm on Windows uses alt where macOS uses cmd. ctrl-alt is AltGr on Windows, so those chords move.
// A key mapped to null is dropped on purpose (macOS-only, or taken by Windows).
const EXCEPTIONS = {
  global: {
    "cmd-alt-[": "ctrl-shift-pageup", "cmd-alt-]": "ctrl-shift-pagedown", "cmd-alt-l": "ctrl-shift-l",
    "cmd-alt-left": null, "cmd-alt-right": null, "cmd-alt-up": null, "cmd-alt-down": null,
    "cmd-alt-h": null, "cmd-h": null, "cmd-q": null, "cmd-m": null,
    "cmd-alt-shift-left": "alt-shift-left", "cmd-alt-shift-right": "alt-shift-right",
    "cmd-alt-shift-up": "alt-shift-up", "cmd-alt-shift-down": "alt-shift-down",
  },
  terminal: {
    "alt-backspace": "ctrl-backspace", "alt-left": "ctrl-left", "alt-right": "ctrl-right",
    "cmd-backspace": null, "cmd-v": "ctrl-shift-v",
  },
};
// Windows-only spellings and keys, each paired with the binding whose action it repeats.
const EXTRAS = {
  global: { "alt-{": "alt-shift-[", "alt-}": "alt-shift-]", "alt-?": "alt-shift-/", "alt-shift-?": "alt-shift-/" },
  terminal: { "ctrl-shift-c": "alt-c", "ctrl-insert": "alt-c", "shift-insert": "ctrl-shift-v", "ctrl-shift-f": "alt-f" },
};
const toWindows = (section, key) =>
  key in (EXCEPTIONS[section] ?? {}) ? EXCEPTIONS[section][key] : key.startsWith("cmd-") ? `alt-${key.slice(4)}` : key;

test("keys.windows.json: the same sections as keys.json, and no cmd or AltGr (ctrl-alt) keys", () => {
  const mac = json("user/keys.json"), win = json("user/keys.windows.json");
  assert.deepEqual(Object.keys(win).sort(), Object.keys(mac).sort());
  for (const [section, keys] of Object.entries(win)) {
    for (const k of Object.keys(keys)) {
      assert.doesNotMatch(k, /(^|-)cmd-/, `${section} ${k}`);
      assert.doesNotMatch(k, /^ctrl-alt-|^alt-ctrl-/, `${section} ${k}`);
    }
  }
});

test("keys.windows.json maps every keys.json binding to the same action, or drops it on purpose", () => {
  const mac = json("user/keys.json"), win = json("user/keys.windows.json");
  for (const [section, keys] of Object.entries(mac)) {
    const seen = new Set();
    for (const [k, action] of Object.entries(keys)) {
      const w = toWindows(section, k);
      if (w === null) continue;
      assert.ok(!seen.has(w), `${section}: ${w} maps twice`);
      seen.add(w);
      assert.ok(w in win[section], `keys.windows.json lacks ${w} for ${k} in ${section}`);
      assert.ok(isDeepStrictEqual(win[section][w], action), `${section} ${w}: ${JSON.stringify(win[section][w])} vs ${JSON.stringify(action)}`);
    }
  }
});

test("keys.windows.json adds only the listed Windows extras, each repeating its pair, and keeps them all", () => {
  const mac = json("user/keys.json"), win = json("user/keys.windows.json");
  for (const [section, keys] of Object.entries(win)) {
    const mapped = new Set(Object.keys(mac[section]).map((k) => toWindows(section, k)).filter((k) => k !== null));
    for (const [k, action] of Object.entries(keys)) {
      if (mapped.has(k)) continue;
      const pair = EXTRAS[section]?.[k];
      assert.ok(pair, `unexpected Windows binding ${k} in ${section}`);
      assert.ok(isDeepStrictEqual(action, keys[pair]), `${section} ${k} repeats ${pair}`);
    }
  }
  for (const [section, extras] of Object.entries(EXTRAS)) for (const k of Object.keys(extras)) assert.ok(k in win[section], `${section} ${k}`);
});

// ---- PowerShell hook ----

const PS1 = join(root, "agent/herdr-context.ps1");
// pwsh's absolute path: the hook runs with PATH set to the stub folder only.
const pwsh = (() => {
  const r = spawnSync("pwsh", ["-NoProfile", "-NonInteractive", "-Command", "[Environment]::ProcessPath"], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() || null : null;
})();
const WIN = process.platform === "win32";
const NASTY = "\x01\x1b\t\"\\é";

// A PATH dir holding only the requested stubs. On Windows they are .cmd files; elsewhere sh scripts.
function stubs(dir, { herdr = true, apollo = false, hc = true, xs = 8600 } = {}) {
  const payload = join(dir, "skill.txt");
  const apolloPayload = join(dir, "apollo-skill.txt");
  writeFileSync(apolloPayload, "APOLLO-SKILL\n");
  writeFileSync(payload, `${NASTY}${"x".repeat(xs)}${"中".repeat(200)}${"😀".repeat(50)}\n`);
  const stub = (name, body) => {
    const f = join(dir, WIN ? `${name}.cmd` : name);
    writeFileSync(f, WIN ? `@echo off\r\n${body}\r\n` : `#!/bin/sh\n${body}\n`);
    if (!WIN) chmodSync(f, 0o755);
  };
  if (herdr) stub("herdr-app", WIN ? `if "%1"=="--skill" type "${payload}"` : `[ "$1" = --skill ] && exec /bin/cat '${payload}'\nexit 0`);
  if (apollo) stub("apollo-app", WIN ? `if "%1"=="--skill" type "${apolloPayload}"` : `[ "$1" = --skill ] && exec /bin/cat '${apolloPayload}'\nexit 0`);
  if (hc) stub("hc", WIN ? "exit /b 0" : "exit 0");
  return dir;
}

function hook(cli, env, opts) {
  const dir = mkdtempSync(join(tmpdir(), "apollo-test."));
  try {
    stubs(dir, opts);
    const base = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|HC_|HERDR_)/.test(k)));
    const r = spawnSync(pwsh, ["-NoProfile", "-NonInteractive", "-File", PS1, cli], {
      env: { ...base, PATH: dir, HC_TERMINAL_ID: "t42", ...env }, encoding: "utf8",
    });
    return { code: r.status, out: r.stdout, bytes: Buffer.byteLength(r.stdout ?? ""), err: r.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("herdr-context.ps1 exists and mirrors the shell hook's rules", () => {
  const s = readFileSync(PS1, "utf8");
  for (const t of ["HC_TERMINAL_ID", "CLAUDE_CODE_ENTRYPOINT", "'sdk-cli'", "9000", "--skill", "hookSpecificOutput", "additionalContext"]) assert.ok(s.includes(t), t);
});

test("herdr-context.ps1: silent outside Herdr, for other Claude entrypoints and unknown CLIs", { skip: !pwsh && "pwsh is not installed" }, () => {
  const cases = [
    ["no HC_TERMINAL_ID", hook("claude", { HC_TERMINAL_ID: "" })],
    ["neither apollo-app nor herdr-app", hook("claude", {}, { herdr: false })],
    ["hc missing", hook("copilot", {}, { hc: false })],
    ["claude-desktop", hook("claude", { CLAUDE_CODE_ENTRYPOINT: "claude-desktop" })],
    ["claude sdk-ts", hook("claude", { CLAUDE_CODE_ENTRYPOINT: "sdk-ts" })],
    ["unknown cli", hook("other", {})],
    ["Claude is case-sensitive", hook("Claude", {})],
  ];
  for (const [name, r] of cases) {
    assert.equal(r.code, 0, `${name}: ${r.err}`);
    assert.equal(r.out, "", name);
  }
});

test("herdr-context.ps1: claude (unset, cli, sdk-cli) and copilot shapes, capped at 9,000 bytes on a whole character", { skip: !pwsh && "pwsh is not installed" }, () => {
  for (const env of [{}, { CLAUDE_CODE_ENTRYPOINT: "cli" }, { CLAUDE_CODE_ENTRYPOINT: "sdk-cli" }]) {
    const r = hook("claude", env);
    assert.equal(r.code, 0, r.err);
    const j = JSON.parse(r.out);
    assert.deepEqual(Object.keys(j), ["hookSpecificOutput"]);
    assert.equal(j.hookSpecificOutput.hookEventName, "SessionStart");
    const text = j.hookSpecificOutput.additionalContext;
    for (const s of ["t42", "`herdr-app --skill`", "`hc --skill`", "\u0001", "\u001b", "\t", '"', "\\", "é"]) assert.ok(text.includes(s), JSON.stringify(s));
    assert.ok(!text.includes("\r") && !text.includes("�"));
    assert.ok(text.endsWith("中") && !text.includes("😀"), "cut inside the 3-byte run");
    assert.ok(r.bytes <= 9001 && r.bytes >= 8990, `bytes ${r.bytes}`);
    assert.ok(r.out.endsWith("\n"));
  }
  const four = JSON.parse(hook("claude", {}, { xs: 8000 }).out).hookSpecificOutput.additionalContext;
  assert.ok(four.endsWith("😀") && !four.includes("�"), "cut inside the 4-byte run");
  const c = hook("copilot", { HERDR_CONTEXT_PROBE: "tok-123" });
  const j = JSON.parse(c.out);
  assert.deepEqual(Object.keys(j), ["additionalContext"]);
  assert.ok(j.additionalContext.includes("tok-123"));
  assert.ok(c.bytes <= 9001);
});

test("herdr-context.ps1: Apollo's apollo-app is found first and named in the primer", { skip: !pwsh && "pwsh is not installed" }, () => {
  for (const [name, opts] of [["only apollo-app", { herdr: false, apollo: true }], ["both", { herdr: true, apollo: true }]]) {
    const r = hook("claude", {}, opts);
    assert.equal(r.code, 0, `${name}: ${r.err}`);
    const text = JSON.parse(r.out).hookSpecificOutput.additionalContext;
    assert.ok(text.includes("Run `apollo-app --skill` before changing the window."), name);
    assert.ok(!text.includes("herdr-app --skill"), name);
    assert.ok(text.endsWith("APOLLO-SKILL"), `${name}: the skill text comes from apollo-app`);
  }
  const herdr = JSON.parse(hook("copilot", {}).out).additionalContext;
  assert.ok(herdr.includes("Run `herdr-app --skill` before changing the window."), "herdr-app alone still works");
});
