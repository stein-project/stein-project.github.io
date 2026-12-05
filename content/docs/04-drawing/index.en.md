---
title: "Drawing on Stein GFX"
summary: "Render and WorldRender, the layers of the world frame, draw descriptions, and why there is no direct OpenGL."
---

Stein GFX is the only renderer: it runs the game on Vulkan or on OpenGL 4.1 core. Mods draw through the Stein API, never with OpenGL directly.

## Why no direct OpenGL

Stein GFX records the frame its own way and may not be on OpenGL at all. A mod calling `GL11`, `GlStateManager` or `Tessellator` would draw nothing, or draw over the wrong frame; a mod that uses the old fixed-function calls (`glBegin`, display lists) is left out of the game, with the reason in the mod list. The Stein API stays the same whichever backend runs.

## Your own shapes

- **2D**, with [`Render`](api:Render): HUD elements, screens and overlays. Shapes, text, items, textures, lines, gradients, arcs, meshes and blend modes. Register a [`HudElement`](api:HudElement) and the player moves and scales it on the HUD grid.
- **3D**, with [`WorldRender`](api:WorldRender), from a [`WorldDraw`](api:WorldDraw) layer: you give world coordinates and sizes in blocks, the Loader handles the camera. `WorldRender.throughWalls` draws markers that never hide behind blocks.

The damage-indicator example draws each number through walls, facing the camera:

```java file=sdk:examples/damage-indicator/src/main/java/com/example/damageindicator/DamageIndicator.java from="WorldRender.throughWalls("
```

A [`Mesh`](api:Mesh) is geometry built once and drawn many times; build it when the mod starts or its content changes, never every frame.

## Draw descriptions

For what Stein GFX draws on its own fast paths, there is no "before/after" event to draw in: describe the look and Stein GFX applies it while it draws. This is the Loader's drawing test mod registering one of each:

```java file=loader:test/mods/drawtest/src/dev/xavier/stein/drawtest/DrawScenes.java from="static void register()"
```

- [`EntityAppearance`](api:EntityAppearance): hide, ghost, tint, outline, hidden parts, scale, per entity and frame.
- [`NameLabelDecor`](api:NameLabelDecor) and [`NameLabelStyle`](api:NameLabelStyle): the label's style, text around it and a second line.
- [`ItemAppearance`](api:ItemAppearance), [`FogParams`](api:FogParams), [`SkyColor`](api:SkyColor), [`BlockHighlight`](api:BlockHighlight), [`BlockModelRule`](api:BlockModelRule).

A provider is called for every entity or item every frame: answer quickly and do not allocate. Every `register` returns a [`Registration`](api:Registration) whose `remove()` takes it back.
