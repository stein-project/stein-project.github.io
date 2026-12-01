---
title: "Atajos"
summary: "Respuestas listas para lo que hacen muchos mods, hechas solo con la API pública."
---

Los [atajos](api:dev.xavier.stein.loader.api.helpers) (`dev.xavier.stein.loader.api.helpers`) vienen en el mismo jar de la Loader API. El módulo se compila **solo contra la API pública y el juego**, así que cada atajo es algo que tu mod podría escribir con eventos, descripciones y mixins.

| Atajo | Para qué |
|---|---|
| [`Gameplay`](api:Gameplay) | interruptores de sprint y de golpe |
| [`ClickQueue`](api:ClickQueue), [`VirtualContainer`](api:VirtualContainer), [`InventoryHelpers`](api:InventoryHelpers) | clics de inventario repartidos en los ticks, contenedores sin pantalla, búsquedas y armadura |
| [`Relations`](api:Relations), [`PlayerGroups`](api:PlayerGroups) | aliados y enemigos compartidos por todos los mods; el grupo de un jugador |
| [`Raycast`](api:Raycast) | todas las entidades en la línea de la mira, con opciones |
| [`ChatText`](api:ChatText), [`Colors`](api:Colors) | componentes de texto; cálculo con colores y los códigos de color del juego |

## Cómo se hace un atajo

Un atajo que necesita un evento registra su listener la primera vez que lo usas, así que un atajo sin usar no cuesta nada. `Gameplay.setNoHitDelay` es el patrón completo: un interruptor y un listener que cancela [`MissPenalty`](api:MissPenalty) mientras está activo.

```java file=loader:src/helpers/java/dev/xavier/stein/loader/api/helpers/Gameplay.java from="public static void setNoHitDelay"
```

Todo atajo tiene ese equivalente: lee su código en `stein-loader-api-named-sources.jar` (el IDE lo muestra) cuando necesites algo un poco distinto.

## Estado compartido

Los atajos los comparten todos los mods: un `Gameplay`, una cola de clics, un `Relations`. El listener que registra un atajo pertenece al mod que lo llamó primero, y se detiene con ese mod.

Los atajos que cambian cómo se juega (`Gameplay`) los detectan los servidores: avisa al jugador y empiézalos desactivados.
