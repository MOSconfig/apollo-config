# Install

[简体中文](Install-zh-CN)

## Layout and theme

Apollo 0.2.1 or newer ships both. Choose them once:

```sh
herdr-app do layout.switch '{"name":"main"}'
herdr-app do app.theme '{"name":"apollo"}'
```

`themes/apollo.json` is the same theme as a file, for programs that read its colors. You don't need to copy it.

## Keys and settings

`user/keys.json` is a full keys file: the Herdr 0.1.14 defaults plus the changes in [Keys](Keys). Copy it over `~/.config/herdr-app/keys.json` only if you want all of it. `user/settings.json` is the author's own settings; you don't need it.

## App icon

`scripts/set-app-icon.sh` sets Apollo's Dock and Finder icon to the Apollo logo (`assets/logo/apollo.icns`). It sets a Finder custom icon on the app and never touches anything inside `Contents/`. It uses `Apollo.app`, else `Herdr.app`, in `~/Applications` or `/Applications`; `--app PATH` picks another.

```sh
scripts/set-app-icon.sh --restart-dock
```

`--restart-dock` restarts the Dock so the icon shows now. `--check` exits 0 only if the custom icon is set. `--remove` puts the app's own icon back.

An update replaces the app and resets the icon, so run it again after each update.

`codesign --verify --strict` then reports "Finder information" detritus. That is expected: `spctl` (Gatekeeper) still accepts the notarized app.

## Windows

The settings home is `~/.config/herdr-app` in your user folder. Copy the Windows keymap from PowerShell:

```powershell
Copy-Item user\keys.windows.json "$HOME\.config\herdr-app\keys.json"
apollo-app do layout.switch --name main
apollo-app do app.theme --name apollo
```

On Windows the command is `apollo-app`.
