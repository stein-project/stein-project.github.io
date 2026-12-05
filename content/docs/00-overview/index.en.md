---
title: "Overview"
summary: "What the Stein Loader, the Stein Loader API and the Stein SDK are, and how they fit together."
---

Stein runs Minecraft 1.8.9 on Java 25 and LWJGL 3, with its own renderer, Stein GFX. Mods are client-side and work on any vanilla server. Three pieces make that possible for mod authors:

| Piece | What it is | You meet it as |
|---|---|---|
| **Stein Loader** | The small core: finds and loads mods, reads `steinmod.json`, applies their mixins, orders mods by priority, stops a mod that fails without taking the game down, and lets a server turn mods off. | Always installed; a mod made only of mixins needs nothing else. |
| **Stein Loader API** | Typed events, draw descriptions, services (settings, the Panel, the HUD grid, keys, languages, drawing, the profiler) and helpers. | What almost every mod compiles against. The SDK adds it for you. |
| **Stein SDK** | A Gradle plugin and a command-line tool: compiles your mod with readable game names, checks every name, writes the mixin refmap and packs the `.steinmod`. It also starts the game from your IDE. | Your build. |

## Why the API is separate from the Loader

The Loader and the Loader API are two jars from the same repository, released together and always installed together. They are kept apart on purpose:

1. **The core almost never changes.** A fix to an event or a helper ships in the API alone, without touching what loads every mod.
2. **The API is built with the same tools you have.** It rests on the Loader, Mixin and the hooks of the Stein Bridge, exactly what a third-party mod can use. If the API can do it, so can you.
3. **Helpers only see the public API.** The helpers module (`api.helpers`) is compiled against the public packages and the game, nothing else: the compiler guarantees that every helper is something your own mod could write. Read their sources as examples.

Players never see the split: the Stein Client and the installer always bring both.

## What is stable

- **Stable and versioned:** events, draw descriptions, services and helpers. What is marked `@Experimental(since = "…")` may still change in a minor version; set `"loader"` in your `steinmod.json` to the newest version you use.
- **No guarantee:** your mixins. They depend on the game's code and on what Stein rewrote in it. The [rewritten-targets table](api:targets) and the Stein Bridge changelog make any break visible.

## Where to start

Read [Getting started](/docs/getting-started/), then [Events or mixins?](/docs/events-or-mixins/). The reference below is generated from the API's own code, so it always matches the version it names.
