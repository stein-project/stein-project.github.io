---
title: "Writing a mixin"
summary: "Mixins with readable names, the automatic refmap, rewritten targets, priority and what is off limits."
---

Stein uses the [Mixin](https://github.com/SpongePowered/Mixin/wiki) library with [MixinExtras](https://github.com/LlamaLad7/MixinExtras/wiki); their documentation applies as written. The template has one mixin, which hides the crosshair while a screen is open:

```java file=sdk:template/src/main/java/com/example/examplemod/mixin/GuiIngameMixin.java from="@Mixin(GuiIngame.class)"
```

1. Put your mixins in **a package of their own** inside your mod's.
2. List them in a config at the root of your resources, `<your-id>.mixins.json`:

```json file=sdk:template/src/main/resources/examplemod.mixins.json
```

3. Name the config in `steinmod.json` (`"mixins": ["examplemod.mixins.json"]`) and set `"loader"` to `0.2.0` or newer.

## Names: the refmap is automatic

Write the same readable MCP names as in the rest of your code, in class literals and in strings alike (`method = "showCrosshair"`). When it builds, the SDK translates them to the game's names, writes `<your-id>.refmap.json` and sets `refmap` in each config. Never write a refmap yourself.

Every name is checked at build time: a method that does not exist stops the build with the closest names. A method with overloads needs its descriptor (`"drawString(Ljava/lang/String;III)I"`); regular-expression selectors are not translated.

## Targets Stein rewrote

Stein adapts some of the game when it installs: bodies it replaced, calls it redirected, and the drawing Stein GFX does itself. A mixin aimed at one of those would change code that never runs, so the Loader checks every mixin at startup and stops the mod with a message naming the target and what to use instead. The whole list is the [rewritten-targets table](api:targets).

## What else to know

- **Stein's own classes** (`dev.xavier.stein.*`) cannot be mixin targets: they change with every version. Reach them through events and services.
- **A failing mixin stops only its mod.** An injection that throws while the game runs suspends its own mod, and the mod list says why.
- **Priority.** Two mods injecting at the same place apply in `"priority"` order: a higher priority applies later, so it sees what lower ones did. Conflicting `@Overwrite`s and `@Redirect`s are reported, naming both mods.
- **Same rules as the rest of your mod.** Draw only through the Stein API (no direct OpenGL), keep per-frame handlers cheap, and prefix your handlers with your mod id (`examplemod$…`): they become members of the game class, next to other mods'.
- **A mod made only of mixins** can compile against the Loader core alone: `stein { loaderApi = false }`.
