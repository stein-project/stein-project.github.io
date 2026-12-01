---
title: "Primeros pasos"
summary: "De la plantilla del SDK a un .steinmod en el juego."
---

Necesitas **Java 25** y **Minecraft 1.8.9** instalados (el SDK usa tu propia copia del juego; no se distribuye nada de Mojang). Los mods son Java 25: records, tipos sealed, patrones en `switch` y text blocks funcionan en el juego.

## 1. Empieza por la plantilla

Descarga `stein-mod-template.zip` de la [última release del SDK](https://github.com/Stein-Project/sdk/releases/latest) y descomprímelo. Es un proyecto Gradle normal con el plugin `dev.xavier.stein.mod`:

```groovy file=sdk:template/settings.gradle
```

```groovy file=sdk:template/build.gradle
```

El primer build prepara el juego para compilar, una vez por máquina, en `~/.stein-sdk`: el juego con los nombres legibles (MCP) y los miembros privados abiertos, así escribes `mc.thePlayer` y lees campos privados sin reflexión.

## 2. El manifiesto

Todo mod tiene un [`steinmod.json`](api:steinmod) en la raíz de sus recursos. El de la plantilla:

```json file=sdk:template/src/main/resources/steinmod.json
```

`entry` es tu clase que implementa [`SteinMod`](api:SteinMod). `loader` es el Stein Loader más antiguo en el que funciona el mod: el `@Experimental(since = …)` más nuevo de la API que usas.

## 3. Tu primer listener

Registra los listeners en el constructor de tu clase de entrada: el Loader sabe que son tuyos, los detiene cuando el mod se desactiva y cuenta su tiempo para tu mod en F3. Este, del mod de prueba de eventos del Loader, añade una línea bajo el tooltip de cada ítem:

```java file=loader:test/mods/eventtest/src/dev/xavier/stein/eventtest/EventTest.java from="Events.on(Tooltip.class"
```

## 4. Compila y juega

```sh
./gradlew build        # build/libs/<Nombre>.steinmod
./gradlew runClient    # juega con Stein y tu mod (ver Ejecutar y depurar)
./gradlew installMod   # o cópialo a .minecraft/mods
```

El mod aparece en la lista de mods del Stein Loader (la pestaña Stein Loader del menú de pausa), con el motivo al lado si no cargó.
