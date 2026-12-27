<div align="center">

# Apollo config

**My settings for [Apollo](https://github.com/ForYouzi/apollo-app), the terminal app for coding agents.**

[![CI](https://github.com/MOSconfig/apollo-config/actions/workflows/ci.yml/badge.svg)](https://github.com/MOSconfig/apollo-config/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Documentation](wiki/Home.md) · [简体中文文档](wiki/Home-zh-CN.md)

</div>

Apollo's own default layout and color theme do the rest. This repo adds only what Apollo doesn't ship:

- **A SonicTerm keymap** for macOS and one for Windows. See [Keys](wiki/Keys.md).
- **Agent context**: a hook script tells Claude Code or Copilot CLI that they run in Apollo. See [Agent Context](wiki/Agent-Context.md).
- **The Apollo colors** as a file, for other programs to read. See [Install](wiki/Install.md).
- **An app icon** for the Dock. See [Install](wiki/Install.md).

## Install

```sh
cp user/keys.json ~/.config/herdr-app/keys.json
herdr-app do layout.switch '{"name":"main"}'
herdr-app do app.theme '{"name":"apollo"}'
```

This replaces your keymap. See [Install](wiki/Install.md) for the rest.

## License

MIT. See [LICENSE](LICENSE).
