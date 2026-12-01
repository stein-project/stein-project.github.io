---
title: "Escribir un mixin"
summary: "Mixins con nombres legibles, el refmap automático, métodos reescritos, prioridad y lo que no se puede."
---

Stein usa la biblioteca [Mixin](https://github.com/SpongePowered/Mixin/wiki) con [MixinExtras](https://github.com/LlamaLad7/MixinExtras/wiki); su documentación vale tal cual. La plantilla tiene un mixin, que oculta la mira mientras hay una pantalla abierta:

```java file=sdk:template/src/main/java/com/example/examplemod/mixin/GuiIngameMixin.java from="@Mixin(GuiIngame.class)"
```

1. Pon tus mixins en **un paquete propio** dentro del de tu mod.
2. Lístalos en una config en la raíz de los recursos, `<tu-id>.mixins.json`:

```json file=sdk:template/src/main/resources/examplemod.mixins.json
```

3. Nombra la config en `steinmod.json` (`"mixins": ["examplemod.mixins.json"]`) y pon `"loader"` en `0.2.0` o superior.

## Nombres: el refmap es automático

Escribe los mismos nombres MCP legibles que en el resto del código, tanto en literales de clase como en strings (`method = "showCrosshair"`). Al compilar, el SDK los traduce a los nombres del juego, escribe `<tu-id>.refmap.json` y pone `refmap` en cada config. Nunca escribas un refmap a mano.

Cada nombre se comprueba al compilar: un método que no existe detiene el build con los nombres más cercanos. Un método con sobrecargas necesita su descriptor (`"drawString(Ljava/lang/String;III)I"`); los selectores con expresiones regulares no se traducen.

## Métodos que Stein reescribió

Stein adapta parte del juego al instalarse: cuerpos que reemplazó, llamadas que redirigió y el dibujo que Stein GFX hace por su cuenta. Un mixin en uno de ellos cambiaría código que nunca se ejecuta, así que el Loader comprueba cada mixin al iniciar y detiene el mod con un mensaje que nombra el método y qué usar en su lugar. La lista completa es la [tabla de métodos reescritos](api:targets).

## Qué más saber

- **Las clases del propio Stein** (`dev.xavier.stein.*`) no pueden ser objetivo de un mixin: cambian en cada versión. Usa los eventos y servicios.
- **Un mixin que falla detiene solo su mod.** Una inyección que lanza una excepción durante el juego suspende su propio mod, y la lista de mods dice por qué.
- **Prioridad.** Dos mods que inyectan en el mismo lugar se aplican por `"priority"`: la mayor se aplica después, así ve lo que hicieron las menores. Los `@Overwrite` y `@Redirect` en conflicto se avisan, con ambos mods.
- **Las mismas reglas que el resto del mod.** Dibuja solo con la API de Stein (sin OpenGL directo), mantén baratos los handlers de cada fotograma y prefija tus handlers con el id del mod (`examplemod$…`): se vuelven miembros de la clase del juego, junto a los de otros mods.
- **Un mod hecho solo de mixins** puede compilar solo contra el núcleo del Loader: `stein { loaderApi = false }`.
