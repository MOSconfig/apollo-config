# 快捷键

[English](Keys)

## 相对 Apollo 默认值的改动

| 按键 | 动作 |
|---|---|
| `cmd-shift-t` | 新建标签页，与 `cmd-t` 相同 |
| `cmd-w` | 关闭窗格（最后一个窗格会关闭标签页）；在 Changes 中则回到终端 |
| `cmd-9` | 最后一个标签页，在 Apollo 的默认布局中有效（需要 Apollo 0.2.1 或更高版本） |
| `cmd-left` / `cmd-right` | 上一个 / 下一个标签页（终端里也一样） |
| `cmd-shift-z` | 放大窗格 |
| `cmd-shift-h` / `cmd-shift-j` / `cmd-shift-k` / `cmd-shift-l` | 转到左 / 下 / 上 / 右边的窗格 |
| `cmd-alt-l` | 切换布局 |
| `cmd-up` / `cmd-down` | 向上 / 向下滚动一行 |
| `cmd-pageup` / `cmd-pagedown` | 向上 / 向下滚动一页 |
| `cmd-home` / `cmd-end` | 滚动到顶部 / 底部 |
| `cmd-shift-=` | 放大 |
| `cmd-[` | 不绑定（在 SonicTerm 里是复制模式） |

Apollo 0.2.1 的其他默认快捷键都保留：`cmd-a` 全选终端内容，`cmd-m` 最小化窗口，`f2` 重命名窗格，`alt-f2` 重命名标签页，`shift-f2` 重命名空间。`cmd-n` 仍然是"新建空间"：Apollo 没有新建窗口的命令。

## 不绑定的 SonicTerm 动作

这些动作在这里没有快捷键。`pane.resize` 是可以绑定的命令；其余的没有命令：广播输入、复制模式、全屏、重新加载和快速选择。

## 可以绑定的命令

Changes 打开时，`changes.next` 移到下一个文件，`changes.previous` 移到上一个，`changes.find` 打开查找。可以在 `keys.json` 里绑定，例如在 `global` 里写 `"cmd-alt-n": "changes.next"`。

## Windows

在 Windows 上，Herdr 把 `cmd` 当作 Windows 键，所以 `user/keys.json` 在那里不合适。`user/keys.windows.json` 是 Windows 快捷键文件。和 Windows 上的 SonicTerm 一样，macOS 用 Cmd 的地方它用 Alt：每个 `cmd-X` 都变成动作相同的 `alt-X`，例外如下：

| macOS | Windows | 原因 |
|---|---|---|
| `cmd-alt-[` / `cmd-alt-]` | `ctrl-shift-pageup` / `ctrl-shift-pagedown` | 在 Windows 上 Ctrl+Alt 就是 AltGr |
| `cmd-alt-l` | `ctrl-shift-l` | AltGr |
| `cmd-alt-shift-left`（以及其他方向键） | `alt-shift-left` | AltGr |
| `cmd-alt-left`（以及其他方向键） | 无 | `alt-left` / `alt-right` 切换标签页；`alt-shift-h` / `alt-shift-j` / `alt-shift-k` / `alt-shift-l` 在窗格间移动 |
| `cmd-v` | `ctrl-shift-v`、`shift-insert` | Windows 的粘贴键 |
| `cmd-backspace` | 无 | |
| 终端里的 `alt-backspace`、`alt-left`、`alt-right` | `ctrl-backspace`、`ctrl-left`、`ctrl-right` | Windows 的按词移动键 |
| `cmd-h`、`cmd-alt-h`、`cmd-q`、`cmd-m` | 无 | 仅限 macOS；Alt+F4 关闭窗口，Win+Down 最小化窗口 |

它还加了几个 Windows 按键：`alt-{`、`alt-}`、`alt-?` 和 `alt-shift-?` 是对应 Shift 写法的重复；终端里加了 `ctrl-shift-c` 和 `ctrl-insert`（复制）以及 `ctrl-shift-f`（搜索）。有一个测试检查 `user/keys.json` 里的每个按键都有对应的 Windows 按键，或者是有意去掉的，所以两个快捷键文件会一起改。
