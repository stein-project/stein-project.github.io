---
title: "Visión general"
summary: "Qué son el Stein Loader, la Stein Loader API y el Stein SDK, y cómo encajan."
---

Stein ejecuta Minecraft 1.8.9 sobre Java 25 y LWJGL 3, con su propio renderizador, Stein GFX. Los mods funcionan solo en el cliente y sirven en cualquier servidor vanilla. Tres piezas lo hacen posible para quien escribe mods:

| Pieza | Qué es | Dónde la encuentras |
|---|---|---|
| **Stein Loader** | El núcleo pequeño: encuentra y carga los mods, lee `steinmod.json`, aplica sus mixins, ordena los mods por prioridad, detiene un mod que falla sin tumbar el juego y deja que un servidor desactive mods. | Siempre instalado; un mod hecho solo de mixins no necesita nada más. |
| **Stein Loader API** | Eventos tipados, descripciones de dibujo, servicios (ajustes, el Panel, la cuadrícula del HUD, teclas, idiomas, dibujo, el profiler) y atajos. | Contra lo que compila casi todo mod. El SDK la añade por ti. |
| **Stein SDK** | Un plugin de Gradle y una herramienta de línea de comandos: compila el mod con los nombres legibles del juego, comprueba cada nombre, escribe el refmap de los mixins y empaqueta el `.steinmod`. También abre el juego desde el IDE. | Tu build. |

## Por qué la API está separada del Loader

El Loader y la Loader API son dos jars del mismo repositorio, publicados juntos y siempre instalados juntos. Están separados a propósito:

1. **El núcleo casi nunca cambia.** Una corrección en un evento o un atajo sale solo en la API, sin tocar lo que carga todos los mods.
2. **La API está hecha con las mismas herramientas que tú.** Se apoya en el Loader, Mixin y los ganchos del Stein Bridge, exactamente lo que puede usar un mod de terceros. Si la API puede, tú también.
3. **Los atajos solo ven la API pública.** El módulo de atajos (`api.helpers`) se compila solo contra los paquetes públicos y el juego: el compilador garantiza que cada atajo es algo que tu mod también podría escribir. Lee su código como ejemplo.

El jugador nunca ve esta división: el Stein Client y el instalador siempre traen ambos.

## Qué es estable

- **Estable y versionado:** eventos, descripciones de dibujo, servicios y atajos. Lo marcado con `@Experimental(since = "…")` aún puede cambiar en una versión menor; pon en `"loader"` de tu `steinmod.json` la versión más nueva que uses.
- **Sin garantía:** tus mixins. Dependen del código del juego y de lo que Stein reescribió en él. La [tabla de métodos reescritos](api:targets) y el changelog del Stein Bridge hacen visible cualquier rotura.

## Por dónde empezar

Lee [Primeros pasos](/docs/getting-started/) y luego [¿Eventos o mixins?](/docs/events-or-mixins/). La referencia de abajo se genera a partir del propio código de la API (en inglés), así que siempre coincide con la versión que indica.
