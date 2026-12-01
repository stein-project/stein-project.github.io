---
title: "Eventos ou mixins?"
summary: "Quando ouvir um evento, quando descrever uma aparência e quando escrever um mixin."
---

Há três jeitos de mudar o jogo. Prefira-os nesta ordem.

## 1. Eventos

[`Events.on`](api:Events:on(Class,EventListener)) ouve um ponto do jogo, com os tipos do próprio jogo. Cada classe de evento traz um contrato fixo ([`EventContract`](api:EventContract)): quando dispara, o que um listener pode fazer (observar, modificar, substituir, cancelar, desenhar), como os listeners se encadeiam e em qual thread. O [catálogo de eventos](api:catalog) lista todos por área.

```java file=loader:src/helpers/java/dev/xavier/stein/loader/api/helpers/Gameplay.java from="public static void setNoHitDelay"
```

Eventos são o contrato estável: continuam funcionando entre versões do Stein, dois mods ouvindo o mesmo evento nunca brigam, e um ponto que ninguém ouve não custa nada. Prioridade menor roda primeiro; sem prioridade, o listener usa a `"priority"` do mod.

## 2. Descrições de desenho

Onde o Stein GFX desenha pelos próprios caminhos rápidos (jogadores, mobs, nomes, itens, o céu, a névoa, o contorno do bloco), não há evento de "antes/depois de desenhar": você descreve a aparência e o Stein GFX a aplica enquanto desenha. Veja [Desenhando no Stein GFX](/docs/drawing/).

## 3. Mixins

Quando nenhum evento ou descrição cobre o que você precisa, escreva um [mixin](/docs/mixins/): código acrescentado numa classe do jogo quando ela carrega. Mixins alcançam qualquer coisa do jogo, mas dependem do código dele e do que o Stein reescreveu, então ficam fora da promessa de estabilidade da API.

| | Eventos e descrições | Mixins |
|---|---|---|
| Estabilidade | API versionada | nenhuma: depende do código do jogo |
| Dois mods no mesmo ponto | os dois rodam, por prioridade | podem conflitar (avisado ao abrir o jogo) |
| Custo quando ninguém usa | nada | o código injetado sempre roda |
| O que o Stein reescreveu | coberto | um mixin ali para o mod ([tabela](api:targets)) |

Falta um evento? Peça: diga onde no jogo você precisa entrar. É assim que a API cresce.
