---
title: "Events or mixins?"
summary: "When to listen to an event, when to describe a look, and when to write a mixin."
---

There are three ways to change the game. Prefer them in this order.

## 1. Events

[`Events.on`](api:Events:on(Class,EventListener)) listens to one point in the game, with the game's own types. Each event class carries a fixed contract ([`EventContract`](api:EventContract)): when it fires, what a listener may do (observe, modify, replace, cancel, draw), how listeners are chained and on which thread. The [events catalog](api:catalog) lists them by area.

```java file=loader:src/helpers/java/dev/xavier/stein/loader/api/helpers/Gameplay.java from="public static void setNoHitDelay"
```

Events are the stable contract: they keep working across game patches and Stein versions, two mods listening to the same event never fight, and a point nobody listens to costs nothing. Lower priority runs first; without one, a listener takes its mod's `"priority"`.

## 2. Draw descriptions

Where Stein GFX draws on its own fast paths (players, mobs, name labels, items, the sky, fog, the block highlight), there is no "before/after drawing" event: you describe the look and Stein GFX applies it while it draws. See [Drawing on Stein GFX](/docs/drawing/).

## 3. Mixins

When no event or description covers what you need, write a [mixin](/docs/mixins/): code added into a game class when it loads. Mixins reach anything in the game, but they depend on the game's code and on what Stein rewrote, so they are outside the API's stability promise.

| | Events and descriptions | Mixins |
|---|---|---|
| Stability | versioned API | none: depends on the game's code |
| Two mods at the same point | both run, in priority order | may conflict (reported at startup) |
| Cost when unused | nothing | the injected code always runs |
| What Stein rewrote | covered | a mixin there stops the mod ([table](api:targets)) |

Missing an event? Ask for it: tell us where in the game you need to hook in. Events are how the API grows.
