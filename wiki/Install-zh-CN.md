# 安装

[English](Install)

## 布局和主题

Apollo 0.2.1 或更新版本自带两者。选择一次即可：

```sh
herdr-app do layout.switch '{"name":"main"}'
herdr-app do app.theme '{"name":"apollo"}'
```

`themes/apollo.json` 是同一个主题的文件，供读取配色的程序使用。你不需要复制它。

## 快捷键和设置

`user/keys.json` 是一个完整的快捷键文件：Apollo 0.2.1 的默认值，加上[快捷键](Keys-zh-CN)里的改动。只有你想全部使用时，才用它覆盖 `~/.config/herdr-app/keys.json`。`user/settings.json` 是作者自己的设置，你不需要它。

## 应用图标

`scripts/set-app-icon.sh` 把 Apollo 在程序坞和访达里的图标换成 Apollo 标志（`assets/logo/apollo.icns`）。它只给应用设置访达自定义图标，从不改动 `Contents/` 里的任何东西。它使用 `~/Applications` 或 `/Applications` 里的 `Apollo.app`，没有时使用 `Herdr.app`；用 `--app PATH` 可以指定别的位置。

```sh
scripts/set-app-icon.sh --restart-dock
```

`--restart-dock` 会重启程序坞，让新图标立刻显示。`--check` 只有在设置了自定义图标时才以 0 退出。`--remove` 会恢复应用自己的图标。

更新会替换整个应用并重置图标，所以每次更新后要再运行一次。

之后 `codesign --verify --strict` 会报告 "Finder information" 残留。这是正常的：`spctl`（Gatekeeper）仍然接受这个经过公证的应用。

## Windows

设置主目录是你的用户文件夹里的 `~/.config/herdr-app`。在 PowerShell 里复制 Windows 快捷键文件：

```powershell
Copy-Item user\keys.windows.json "$HOME\.config\herdr-app\keys.json"
apollo-app do layout.switch --name main
apollo-app do app.theme --name apollo
```

在 Windows 上命令是 `apollo-app`。
