# 开发

[English](Development)

## 测试

```sh
npm test
scripts/check.sh all
scripts/in-clone.sh bash test/safe-rm.test.sh
scripts/in-clone.sh bash test/in-clone.test.sh
scripts/in-clone.sh bash test/set-app-icon.test.sh
```

`scripts/check.sh all` 会检查 JSON、主题和快捷键表、agent 脚本、隐私（没有作者的路径或真实 id）、wiki 双语页面和文档。会创建或删除文件的测试只在一次性克隆中运行（`scripts/in-clone.sh`）。

`scripts/gen-keys.sh --write` 根据默认值和 `user/keys.overrides.json` 重新生成 `user/keys.json`。`scripts/gen-logo.sh` 根据 `assets/logo/apollo.svg` 重新生成 `assets/logo/apollo.icns`。

## CI

`.github/workflows/ci.yml` 在每个 pull request 和每次推送到 `main` 时于 `ubuntu-latest` 上运行同样的检查，不用任何 secret，并对每个脚本运行 `shellcheck`。pull request 有新推送时，会取消它较早的运行。
