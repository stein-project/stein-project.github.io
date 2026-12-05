---
title: "¿Eventos o mixins?"
summary: "Cuándo escuchar un evento, cuándo describir una apariencia y cuándo escribir un mixin."
---

Hay tres formas de cambiar el juego. Prefiérelas en este orden.

## 1. Eventos

[`Events.on`](api:Events:on(Class,EventListener)) escucha un punto del juego, con los tipos del propio juego. Cada clase de evento lleva un contrato fijo ([`EventContract`](api:EventContract)): cuándo se dispara, qué puede hacer un listener (observar, modificar, reemplazar, cancelar, dibujar), cómo se encadenan los listeners y en qué hilo. El [catálogo de eventos](api:catalog) los lista por área.

```java file=loader:src/helpers/java/dev/xavier/stein/loader/api/helpers/Gameplay.java from="public static void setNoHitDelay"
```

Los eventos son el contrato estable: siguen funcionando entre versiones de Stein, dos mods que escuchan el mismo evento nunca chocan, y un punto que nadie escucha no cuesta nada. La prioridad más baja se ejecuta primero; sin prioridad, el listener usa la `"priority"` de su mod.

## 2. Descripciones de dibujo

Donde Stein GFX dibuja por sus propios caminos rápidos (jugadores, mobs, nombres, ítems, el cielo, la niebla, el contorno del bloque), no hay evento de "antes/después de dibujar": describes la apariencia y Stein GFX la aplica mientras dibuja. Consulta [Dibujar en Stein GFX](/docs/drawing/).

## 3. Mixins

Cuando ningún evento ni descripción cubre lo que necesitas, escribe un [mixin](/docs/mixins/): código añadido a una clase del juego cuando se carga. Los mixins llegan a cualquier parte del juego, pero dependen de su código y de lo que Stein reescribió, así que quedan fuera de la promesa de estabilidad de la API.

| | Eventos y descripciones | Mixins |
|---|---|---|
| Estabilidad | API versionada | ninguna: depende del código del juego |
| Dos mods en el mismo punto | ambos se ejecutan, por prioridad | pueden chocar (se avisa al iniciar) |
| Coste si nadie lo usa | nada | el código inyectado siempre se ejecuta |
| Lo que Stein reescribió | cubierto | un mixin ahí detiene el mod ([tabla](api:targets)) |

¿Falta un evento? Pídelo: di dónde del juego necesitas entrar. Así crece la API.
