# Keys

[简体中文](Keys-zh-CN)

## Changes from Apollo's defaults

| Key | Action |
|---|---|
| `cmd-shift-t` | new tab, like `cmd-t` |
| `cmd-w` | close pane (the last pane closes the tab); in Changes, go back to the terminal |
| `cmd-9` | last tab, in Apollo's default layout (Apollo 0.2.1 or later) |
| `cmd-left` / `cmd-right` | previous / next tab (also in the terminal) |
| `cmd-shift-z` | zoom pane |
| `cmd-shift-h` / `cmd-shift-j` / `cmd-shift-k` / `cmd-shift-l` | go to the pane left / down / up / right |
| `cmd-alt-l` | switch layout |
| `cmd-up` / `cmd-down` | scroll one line up / down |
| `cmd-pageup` / `cmd-pagedown` | scroll one page up / down |
| `cmd-home` / `cmd-end` | scroll to top / bottom |
| `cmd-shift-=` | zoom in |

Every other default of Apollo 0.2.1 stays: `cmd-[` / `cmd-]` go to the previous / next agent, `cmd-a` selects the whole terminal, `cmd-m` minimizes the window, `f2` renames the pane, `alt-f2` the tab and `shift-f2` the space. `cmd-n` stays "new space": Apollo has no new-window command.

## Unbound SonicTerm actions

These have no key here. `pane.resize` is a command you can bind; the rest have no command: broadcast, copy mode, fullscreen, reload and quick select.

## Commands you can bind

While Changes is open, `changes.next` moves to the next file, `changes.previous` to the one before, and `changes.find` opens its search. Bind them in `keys.json`, for example `"cmd-alt-n": "changes.next"` in `global`.

## Windows

On Windows Apollo reads `cmd` as the Windows key, so `user/keys.json` doesn't fit there. `user/keys.windows.json` is the Windows keymap. Like SonicTerm on Windows, it uses Alt where macOS uses Cmd: every `cmd-X` key becomes `alt-X` with the same action, except:

| macOS | Windows | Why |
|---|---|---|
| `cmd-alt-[` / `cmd-alt-]` | `ctrl-shift-pageup` / `ctrl-shift-pagedown` | Ctrl+Alt is AltGr on Windows |
| `cmd-alt-l` | `ctrl-shift-l` | AltGr |
| `cmd-alt-shift-left` (and the other arrows) | `alt-shift-left` | AltGr |
| `cmd-alt-left` (and the other arrows) | none | `alt-left` / `alt-right` switch tabs; `alt-shift-h` / `alt-shift-j` / `alt-shift-k` / `alt-shift-l` move between panes |
| `cmd-v` | `ctrl-shift-v`, `shift-insert` | Windows paste keys |
| `cmd-backspace` | none | |
| terminal `alt-backspace`, `alt-left`, `alt-right` | `ctrl-backspace`, `ctrl-left`, `ctrl-right` | Windows word keys |
| `cmd-h`, `cmd-alt-h`, `cmd-q`, `cmd-m` | none | macOS only; Alt+F4 closes the window, Win+Down minimizes it |

It adds a few Windows keys: `alt-{`, `alt-}`, `alt-?` and `alt-shift-?` repeat their shifted spellings, and the terminal adds `ctrl-shift-c` and `ctrl-insert` (copy) and `ctrl-shift-f` (search). A test checks that every key in `user/keys.json` has its Windows key or is dropped on purpose, so the two keymaps change together.
