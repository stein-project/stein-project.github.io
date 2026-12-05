---
title: "Ejecutar y depurar"
summary: "runClient, debugClient, genSources y las configuraciones de ejecución del IDE."
---

El script de build de la plantilla lista las tareas que vas a usar:

```groovy file=sdk:template/build.gradle
```

## Juega desde Gradle o el IDE

```sh
./gradlew runClient                      # compila y juega con Stein y este mod
./gradlew debugClient                    # lo mismo, con un puerto de depuración en 5005
./gradlew genIntellijRuns                # configuraciones de IntelliJ IDEA (genEclipseRuns para Eclipse)
```

`runClient` abre **el Stein instalado en tu máquina** (el que el Stein Client o el instalador montó a partir de tu copia del juego) con una carpeta de juego del proyecto, `build/run`. Su carpeta `mods` tiene tu mod y los `.steinmod` de `modsDir` (o `-Pstein.mods=<carpeta>`), renovados en cada ejecución. Nada de tu instalación se copia ni se cambia. Instala Stein y abre el juego una vez antes del primer `runClient`.

En IntelliJ IDEA, ejecuta o **depura** la tarea `runClient`: depurar conecta el IDE al juego, con breakpoints en tu código. Cualquier otro depurador se conecta a `debugClient` en el puerto 5005 (`-Pstein.debugSuspend=true` lo espera). El juego ejecuta el `.steinmod` compilado, así que un cambio en el código necesita una nueva ejecución.

## Lee el código del juego

```sh
./gradlew genSources
```

descompila el juego con nombres legibles para que el IDE lo muestre; luego recarga el proyecto Gradle. Se queda en tu máquina: nunca lo subas ni lo distribuyas.

## Cuando algo sale mal

- **"reference(s) to the game that do not exist"** al compilar: un nombre que no existe en 1.8.9, o una errata; el mensaje dice cuál.
- **"problem(s) in the mixins"** al compilar: un miembro del juego que no existe (con los nombres más cercanos), un método con sobrecargas sin descriptor, o una clase de Stein como objetivo.
- **Un objetivo de mixin "rewritten by Stein"** al iniciar: consulta la [tabla de métodos reescritos](api:targets).
- **Mod en gris en la lista:** el motivo está al lado. El stack trace de un mod que no cargó está en `logs/latest.log`.
- **F3** muestra cuánto cuesta cada mod por fotograma ("Mod time"): mantén el tuyo bajo.
