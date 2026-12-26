// README, LICENSE and CLAUDE.md say what the repo really does. Full docs live in wiki/ (test/wiki.test.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const read = (f) => readFileSync(join(root, f), "utf8");

test("README opens with a centered header, is short, and links to pages that exist", () => {
  const md = read("README.md"), head = md.slice(0, md.indexOf("</div>"));
  assert.match(md, /^<div align="center">\n/);
  assert.match(head, /^# Apollo config$/m);
  assert.match(head, /actions\/workflows\/ci\.yml\/badge\.svg/);
  assert.match(head, /license-MIT/);
  assert.ok(head.includes("[Documentation](wiki/Home.md) · [简体中文文档](wiki/Home-zh-CN.md)"));
  assert.ok(md.split("\n").length <= 60);
  const links = [...md.matchAll(/\]\((wiki\/[^)]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length >= 4);
  for (const l of links) assert.ok(existsSync(join(root, l)), `${l} exists`);
});

test("LICENSE is MIT with the owner's copyright", () => {
  const t = read("LICENSE");
  assert.match(t, /^MIT License\n/);
  assert.match(t, /^Copyright \(c\) 2026 D0n9X1n$/m);
  assert.match(t, /Permission is hereby granted, free of charge/);
  assert.match(t, /THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND/);
});

test("CLAUDE.md: read the wiki first; the wiki is canonical; never track specs, plans or design", () => {
  const md = read("CLAUDE.md");
  assert.match(md, /^# CLAUDE\.md/);
  assert.match(md, /\(wiki\/Home\.md\)/);
  assert.match(md, /canonical/i);
  assert.match(md, /-zh-CN/);
  assert.match(md, /_Sidebar\.md/);
  assert.match(md, /[Nn]ever track design notes, specs or plans/);
  assert.match(md, /`docs\/`/);
  assert.match(md, /scripts\/check\.sh all/);
});
