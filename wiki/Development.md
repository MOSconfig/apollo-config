# Development

[简体中文](Development-zh-CN)

## Tests

```sh
npm test
scripts/check.sh all
scripts/in-clone.sh bash test/safe-rm.test.sh
scripts/in-clone.sh bash test/in-clone.test.sh
scripts/in-clone.sh bash test/set-app-icon.test.sh
```

`scripts/check.sh all` checks JSON, the theme and keys tables, the agent script, privacy (no owner paths or real ids), the wiki pairs and the docs. Tests that make or delete files run only inside a disposable clone (`scripts/in-clone.sh`).

`scripts/gen-keys.sh --write` regenerates `user/keys.json` from the defaults and `user/keys.overrides.json`. `scripts/gen-logo.sh` regenerates `assets/logo/apollo.icns` from `assets/logo/apollo.svg`.

## CI

`.github/workflows/ci.yml` runs the same checks on `ubuntu-latest` for every pull request and every push to `main`, with no secrets, plus `shellcheck` on every script. A new push to a pull request cancels its older run.
