# CLAUDE.md — apollo-config

Settings for the Apollo app: keymaps, the color theme as a file, an agent hook and an app icon. The layout and its mods are Apollo's own; don't add copies here. Keep changes small and tested.

## Read first

- [`wiki/Home.md`](wiki/Home.md) — what is here, and the page map.
- [`wiki/Development.md`](wiki/Development.md) — tests and CI.

## Documentation rule

`wiki/` is the canonical and only documentation folder. Each page has an English `wiki/<Page>.md` and a Chinese `wiki/<Page>-zh-CN.md` with the same headings and facts; change both together. Pages link by bare name (`[Install](Install)`), and `wiki/_Sidebar.md` links every page. Use short, simple words.

Never track design notes, specs or plans. `docs/` is git-ignored; keep local drafts there.

## Check

```sh
scripts/check.sh all
```
