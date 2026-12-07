---
title: "Publishing a mod"
summary: "The steinmods.json index, and how the Stein Client finds, installs and updates your mod."
---

A player can drop your `.steinmod` into the mods folder by hand, but then it never updates. To have the Stein Client install and update it, publish a **mod index**, `steinmods.json`, with every stable release, always at the same address:

```text
https://github.com/<you>/<repo>/releases/latest/download/steinmods.json
```

The player pastes that link (or the JSON itself) under third-party mods in the Stein Client, reads a warning that names you and where the files come from, and from then on the client downloads each version you release.

```json
{
  "format": 1,
  "name": "My mods",
  "author": "You",
  "homepage": "https://github.com/you/my-mod",
  "source": "https://github.com/you/my-mod/releases/latest/download/steinmods.json",
  "mods": [
    {
      "id": "mymod",
      "modId": "mymod",
      "name": "My Mod",
      "version": "1.0.0",
      "file": "MyMod.steinmod",
      "url": "https://github.com/you/my-mod/releases/download/v1.0.0/MyMod.steinmod",
      "sha256": "<sha256 of the file, 64 hex digits>",
      "loader": "0.2.0",
      "description": "One line for the mod list."
    }
  ]
}
```

- `modId` is the `id` of your [`steinmod.json`](api:steinmod): the client refuses a file whose id is not the one the index names.
- `file` is a plain name ending in `.steinmod`; `url` must be `https`; `sha256` is checked before the file enters the mods folder.
- `loader` is the oldest Stein Loader your mod runs on, as in `steinmod.json`.
- `source` is the address of the index itself, so a player who pasted the JSON keeps following it.
- One index can list several mods. An official mod with the same `modId` always wins over a third-party one.

## How the official mods do it

Each official mod publishes its own index the same way, from its release workflow (`.github/workflows/release.yml` and `.github/scripts/mod.sh` in any of them, for example [HUD](https://github.com/Stein-Project/hud-mod)): pushing a `v<version>` tag builds the mod, checks the changelog and publishes the release with the `.steinmod`, its checksums and `steinmods.json`. The index always sits on the latest stable release, so `releases/latest/download/steinmods.json` always points to it. A test version (`v<version>-rc.N`) is published as a pre-release and listed in a `test` block of the latest stable index, which only players who turned on test versions see. Copy those two files and change the mod's id and description at the top of the workflow.

Set `"source"` in your `steinmod.json` to the same address, and the Panel tells players when a newer version is out.
