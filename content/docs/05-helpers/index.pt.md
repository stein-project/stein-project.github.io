---
title: "Atalhos"
summary: "Respostas prontas para o que muitos mods fazem, feitas só com a API pública."
---

Os [atalhos](api:dev.xavier.stein.loader.api.helpers) (`dev.xavier.stein.loader.api.helpers`) vêm no mesmo jar da Loader API. O módulo é compilado **só contra a API pública e o jogo**, então cada atalho é algo que o seu mod poderia escrever com eventos, descrições e mixins.

| Atalho | Para quê |
|---|---|
| [`Gameplay`](api:Gameplay) | interruptores de corrida e de golpe |
| [`ClickQueue`](api:ClickQueue), [`VirtualContainer`](api:VirtualContainer), [`InventoryHelpers`](api:InventoryHelpers) | cliques de inventário espalhados pelos ticks, contêineres sem tela, buscas e armadura |
| [`Relations`](api:Relations), [`PlayerGroups`](api:PlayerGroups) | aliados e inimigos compartilhados por todos os mods; o grupo de um jogador |
| [`Raycast`](api:Raycast) | todas as entidades na linha da mira, com opções |
| [`ChatText`](api:ChatText), [`Colors`](api:Colors) | componentes de texto; contas com cores e os códigos de cor do jogo |

## Como um atalho é feito

Um atalho que precisa de um evento registra o listener na primeira vez que você o usa, então um atalho sem uso não custa nada. `Gameplay.setNoHitDelay` é o padrão inteiro: um interruptor e um listener que cancela o [`MissPenalty`](api:MissPenalty) enquanto ele está ligado.

```java file=loader:src/helpers/java/dev/xavier/stein/loader/api/helpers/Gameplay.java from="public static void setNoHitDelay"
```

Todo atalho tem esse equivalente: leia o código dele em `stein-loader-api-named-sources.jar` (a IDE mostra) quando precisar de algo um pouco diferente.

## Estado compartilhado

Os atalhos são compartilhados por todos os mods: um `Gameplay`, uma fila de cliques, um `Relations`. O listener que um atalho registra pertence ao mod que o chamou primeiro, e para junto com ele.

Atalhos que mudam como o jogo se joga (`Gameplay`) são detectados pelos servidores: avise o jogador e comece com eles desligados.
