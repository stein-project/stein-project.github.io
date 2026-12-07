---
title: "Publicar un mod"
summary: "El índice steinmods.json, y cómo el Stein Client encuentra, instala y actualiza tu mod."
---

Un jugador puede poner tu `.steinmod` en la carpeta de mods a mano, pero entonces nunca se actualiza. Para que el Stein Client lo instale y actualice, publica un **índice de mods**, `steinmods.json`, con cada release estable, siempre en la misma dirección:

```text
https://github.com/<tú>/<repo>/releases/latest/download/steinmods.json
```

El jugador pega ese enlace (o el propio JSON) en mods de terceros del Stein Client, lee un aviso que te nombra a ti y de dónde vienen los archivos, y desde entonces el cliente descarga cada versión que publiques.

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

- `modId` es el `id` de tu [`steinmod.json`](api:steinmod): el cliente rechaza un archivo cuyo id no es el que dice el índice.
- `file` es un nombre simple que termina en `.steinmod`; `url` debe ser `https`; el `sha256` se comprueba antes de que el archivo entre en la carpeta de mods.
- `loader` es el Stein Loader más antiguo en el que funciona tu mod, como en `steinmod.json`.
- `source` es la dirección del propio índice, para que quien pegó el JSON lo siga.
- Un índice puede listar varios mods. Un mod oficial con el mismo `modId` siempre gana a uno de terceros.

## Cómo lo hacen los mods oficiales

Cada mod oficial publica su propio índice igual, desde su workflow de release (`.github/workflows/release.yml` y `.github/scripts/mod.sh` en cualquiera de ellos, por ejemplo [HUD](https://github.com/Stein-Project/hud-mod)): una etiqueta `v<versión>` compila el mod, comprueba el changelog y publica la release con el `.steinmod`, sus checksums y `steinmods.json`. El índice está siempre en la última release estable, así que `releases/latest/download/steinmods.json` siempre apunta a él. Una versión de prueba (`v<versión>-rc.N`) se publica como pre-release y entra en un bloque `test` del índice estable más reciente, que solo ven quienes activaron las versiones de prueba. Copia esos dos archivos y cambia el id y la descripción del mod al principio del workflow.

Pon la misma dirección en `"source"` de tu `steinmod.json`, y el Panel avisa a los jugadores cuando sale una versión nueva.
