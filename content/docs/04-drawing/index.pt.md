---
title: "Desenhando no Stein GFX"
summary: "Render e WorldRender, as camadas do quadro do mundo, descrições de desenho e por que não há OpenGL direto."
---

O Stein GFX é o único renderizador: roda o jogo em Vulkan ou em OpenGL 4.1 core. Os mods desenham pela API do Stein, nunca com OpenGL direto.

## Por que não há OpenGL direto

O Stein GFX grava o quadro do jeito dele e pode nem estar em OpenGL. Um mod que chama `GL11`, `GlStateManager` ou `Tessellator` não desenharia nada, ou desenharia no quadro errado; um mod que usa as chamadas antigas de pipeline fixo (`glBegin`, display lists) fica fora do jogo, com o motivo na lista de mods. A API do Stein é a mesma em qualquer backend.

## Suas próprias formas

- **2D**, com [`Render`](api:Render): elementos do HUD, telas e sobreposições. Formas, texto, itens, texturas, linhas, gradientes, arcos, malhas e modos de mistura. Registre um [`HudElement`](api:HudElement) e o jogador o move e redimensiona na grade do HUD.
- **3D**, com [`WorldRender`](api:WorldRender), a partir de uma camada do [`WorldDraw`](api:WorldDraw): você passa coordenadas do mundo e tamanhos em blocos, o Loader cuida da câmera. `WorldRender.throughWalls` desenha marcadores que nunca se escondem atrás dos blocos.

O exemplo damage-indicator desenha cada número através das paredes, virado para a câmera:

```java file=sdk:examples/damage-indicator/src/main/java/com/example/damageindicator/DamageIndicator.java from="WorldRender.throughWalls("
```

Um [`Mesh`](api:Mesh) é geometria montada uma vez e desenhada muitas; monte-o quando o mod inicia ou quando o conteúdo muda, nunca a cada quadro.

## Descrições de desenho

Para o que o Stein GFX desenha pelos próprios caminhos rápidos, não há evento de "antes/depois" para desenhar: descreva a aparência e o Stein GFX a aplica enquanto desenha. Este é o mod de teste de desenho do Loader registrando uma de cada:

```java file=loader:test/mods/drawtest/src/dev/xavier/stein/drawtest/DrawScenes.java from="static void register()"
```

- [`EntityAppearance`](api:EntityAppearance): esconder, fantasma, tom, contorno, partes escondidas, escala, por entidade e quadro.
- [`NameLabelDecor`](api:NameLabelDecor) e [`NameLabelStyle`](api:NameLabelStyle): o estilo do nome, texto em volta e uma segunda linha.
- [`ItemAppearance`](api:ItemAppearance), [`FogParams`](api:FogParams), [`SkyColor`](api:SkyColor), [`BlockHighlight`](api:BlockHighlight), [`BlockModelRule`](api:BlockModelRule).

Um provedor é chamado para cada entidade ou item a cada quadro: responda rápido e não aloque. Todo `register` devolve um [`Registration`](api:Registration), cujo `remove()` o retira.
