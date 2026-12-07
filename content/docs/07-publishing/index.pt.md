---
title: "Publicando um mod"
summary: "O índice steinmods.json, e como o Stein Client acha, instala e atualiza o seu mod."
---

O jogador pode pôr o seu `.steinmod` na pasta de mods à mão, mas aí ele nunca atualiza. Para o Stein Client instalar e atualizar o mod, publique um **índice de mods**, `steinmods.json`, em cada release estável, sempre no mesmo endereço:

```text
https://github.com/<você>/<repo>/releases/latest/download/steinmods.json
```

O jogador cola esse link (ou o próprio JSON) em mods de terceiros no Stein Client, lê um aviso que cita você e de onde vêm os arquivos, e a partir daí o cliente baixa cada versão que você lançar.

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

- `modId` é o `id` do seu [`steinmod.json`](api:steinmod): o cliente recusa um arquivo cujo id não é o que o índice diz.
- `file` é um nome simples terminado em `.steinmod`; `url` tem de ser `https`; o `sha256` é conferido antes de o arquivo entrar na pasta de mods.
- `loader` é o Stein Loader mais antigo em que o mod roda, como no `steinmod.json`.
- `source` é o endereço do próprio índice, para quem colou o JSON continuar seguindo-o.
- Um índice pode listar vários mods. Um mod oficial com o mesmo `modId` sempre vence um de terceiro.

## Como os mods oficiais fazem

Cada mod oficial publica o próprio índice do mesmo jeito, pelo workflow de release (`.github/workflows/release.yml` e `.github/scripts/mod.sh` em qualquer um deles, por exemplo o [HUD](https://github.com/Stein-Project/hud-mod)): uma tag `v<versão>` compila o mod, confere o changelog e publica a release com o `.steinmod`, os checksums e o `steinmods.json`. O índice fica sempre na última release estável, então `releases/latest/download/steinmods.json` sempre aponta para ele. Uma versão de teste (`v<versão>-rc.N`) sai como pre-release e entra num bloco `test` do índice estável mais recente, que só vê quem ligou as versões de teste. Copie esses dois arquivos e troque o id e a descrição do mod no topo do workflow.

Ponha o mesmo endereço em `"source"` no `steinmod.json`, e o Painel avisa o jogador quando sai uma versão nova.
