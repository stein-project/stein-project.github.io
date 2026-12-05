---
title: "Visão geral"
summary: "O que são o Stein Loader, a Stein Loader API e o Stein SDK, e como se encaixam."
---

O Stein roda o Minecraft 1.8.9 no Java 25 e no LWJGL 3, com um renderizador próprio, o Stein GFX. Os mods rodam só no cliente e funcionam em qualquer servidor vanilla. Três peças tornam isso possível para quem faz mods:

| Peça | O que é | Onde você a encontra |
|---|---|---|
| **Stein Loader** | O núcleo pequeno: acha e carrega os mods, lê o `steinmod.json`, aplica os mixins deles, ordena os mods pela prioridade, para um mod que falha sem derrubar o jogo e deixa um servidor desligar mods. | Sempre instalado; um mod feito só de mixins não precisa de mais nada. |
| **Stein Loader API** | Eventos tipados, descrições de desenho, serviços (configurações, o Painel, a grade do HUD, teclas, idiomas, desenho, o profiler) e atalhos. | Aquilo contra o que quase todo mod compila. O SDK a adiciona para você. |
| **Stein SDK** | Um plugin do Gradle e uma ferramenta de linha de comando: compila o mod com os nomes legíveis do jogo, confere cada nome, escreve o refmap dos mixins e empacota o `.steinmod`. Também abre o jogo pela IDE. | O seu build. |

## Por que a API é separada do Loader

O Loader e a Loader API são dois jars do mesmo repositório, lançados juntos e sempre instalados juntos. Eles ficam separados de propósito:

1. **O núcleo quase nunca muda.** Uma correção num evento ou num atalho sai só na API, sem mexer no que carrega todos os mods.
2. **A API é feita com as mesmas ferramentas que você tem.** Ela se apoia no Loader, no Mixin e nos ganchos do Stein Bridge, exatamente o que um mod de terceiro pode usar. Se a API consegue, você também consegue.
3. **Os atalhos só enxergam a API pública.** O módulo de atalhos (`api.helpers`) é compilado só contra os pacotes públicos e o jogo: o compilador garante que cada atalho é algo que o seu mod também poderia escrever. Leia o código deles como exemplo.

O jogador nunca vê essa divisão: o Stein Client e o instalador sempre trazem os dois.

## O que é estável

- **Estável e versionado:** eventos, descrições de desenho, serviços e atalhos. O que está marcado `@Experimental(since = "…")` ainda pode mudar numa versão menor; ponha no `"loader"` do seu `steinmod.json` a versão mais nova que você usa.
- **Sem garantia:** os seus mixins. Eles dependem do código do jogo e do que o Stein reescreveu nele. A [tabela de métodos reescritos](api:targets) e o changelog do Stein Bridge deixam qualquer quebra visível.

## Por onde começar

Leia [Primeiros passos](/docs/getting-started/) e depois [Eventos ou mixins?](/docs/events-or-mixins/). A referência abaixo é gerada a partir do próprio código da API (em inglês), então sempre bate com a versão que cita.
