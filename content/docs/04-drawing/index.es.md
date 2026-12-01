---
title: "Dibujar en Stein GFX"
summary: "Render y WorldRender, las capas del fotograma del mundo, descripciones de dibujo y por qué no hay OpenGL directo."
---

Stein GFX es el único renderizador: ejecuta el juego en Vulkan o en OpenGL 4.1 core. Los mods dibujan con la API de Stein, nunca con OpenGL directo.

## Por qué no hay OpenGL directo

Stein GFX graba el fotograma a su manera y puede que ni siquiera esté en OpenGL. Un mod que llama a `GL11`, `GlStateManager` o `Tessellator` no dibujaría nada, o lo haría sobre el fotograma equivocado; un mod que usa las llamadas antiguas de pipeline fijo (`glBegin`, display lists) queda fuera del juego, con el motivo en la lista de mods. La API de Stein es la misma con cualquier backend.

## Tus propias formas

- **2D**, con [`Render`](api:Render): elementos del HUD, pantallas y superposiciones. Formas, texto, ítems, texturas, líneas, degradados, arcos, mallas y modos de mezcla. Registra un [`HudElement`](api:HudElement) y el jugador lo mueve y escala en la cuadrícula del HUD.
- **3D**, con [`WorldRender`](api:WorldRender), desde una capa de [`WorldDraw`](api:WorldDraw): das coordenadas del mundo y tamaños en bloques, el Loader se ocupa de la cámara. `WorldRender.throughWalls` dibuja marcadores que nunca se esconden tras los bloques.

El ejemplo damage-indicator dibuja cada número a través de las paredes, mirando a la cámara:

```java file=sdk:examples/damage-indicator/src/main/java/com/example/damageindicator/DamageIndicator.java from="WorldRender.throughWalls("
```

Un [`Mesh`](api:Mesh) es geometría construida una vez y dibujada muchas; constrúyelo al iniciar el mod o cuando cambie su contenido, nunca en cada fotograma.

## Descripciones de dibujo

Para lo que Stein GFX dibuja por sus propios caminos rápidos, no hay evento de "antes/después" donde dibujar: describe la apariencia y Stein GFX la aplica mientras dibuja. Este es el mod de prueba de dibujo del Loader registrando una de cada:

```java file=loader:test/mods/drawtest/src/dev/xavier/stein/drawtest/DrawScenes.java from="static void register()"
```

- [`EntityAppearance`](api:EntityAppearance): ocultar, fantasma, tinte, contorno, partes ocultas, escala, por entidad y fotograma.
- [`NameLabelDecor`](api:NameLabelDecor) y [`NameLabelStyle`](api:NameLabelStyle): el estilo del nombre, texto alrededor y una segunda línea.
- [`ItemAppearance`](api:ItemAppearance), [`FogParams`](api:FogParams), [`SkyColor`](api:SkyColor), [`BlockHighlight`](api:BlockHighlight), [`BlockModelRule`](api:BlockModelRule).

Un proveedor se llama para cada entidad o ítem en cada fotograma: responde rápido y no reserves memoria. Cada `register` devuelve un [`Registration`](api:Registration) cuyo `remove()` lo retira.
