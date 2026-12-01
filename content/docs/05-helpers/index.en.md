---
title: "Helpers"
summary: "Ready-made answers to what many mods do, built only on the public API."
---

The [helpers](api:dev.xavier.stein.loader.api.helpers) (`dev.xavier.stein.loader.api.helpers`) come in the same Loader API jar. The module is compiled **only against the public API and the game**, so every helper is something your mod could write with events, descriptions and mixins.

| Helper | What for |
|---|---|
| [`Gameplay`](api:Gameplay) | sprint and hit switches |
| [`ClickQueue`](api:ClickQueue), [`VirtualContainer`](api:VirtualContainer), [`InventoryHelpers`](api:InventoryHelpers) | inventory clicks over the ticks, containers without a screen, searches and armour |
| [`Relations`](api:Relations), [`PlayerGroups`](api:PlayerGroups) | allies and enemies shared by every mod; a player's group |
| [`Raycast`](api:Raycast) | every entity on the line of aim, with options |
| [`ChatText`](api:ChatText), [`Colors`](api:Colors) | text components; color arithmetic and the game's color codes |

## How a helper is made

A helper that needs an event registers its listener the first time you use it, so an unused helper costs nothing. `Gameplay.setNoHitDelay` is the whole pattern: a switch, and a listener that cancels [`MissPenalty`](api:MissPenalty) while the switch is on.

```java file=loader:src/helpers/java/dev/xavier/stein/loader/api/helpers/Gameplay.java from="public static void setNoHitDelay"
```

The same equivalent exists for every helper: read its source in `stein-loader-api-named-sources.jar` (your IDE shows it) when you need something slightly different.

## Shared state

Helpers are shared by every mod: one `Gameplay`, one click queue, one `Relations`. A listener a helper registers belongs to the mod that first called it, and stops with that mod.

Helpers that change how the game plays (`Gameplay`) are detected by servers: say so to the player and start them off.
