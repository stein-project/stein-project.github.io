---
title: "Running and debugging"
summary: "runClient, debugClient, genSources and IDE run configurations."
---

The template's build script lists the tasks you will use:

```groovy file=sdk:template/build.gradle
```

## Play from Gradle or the IDE

```sh
./gradlew runClient                      # build, then play with Stein and this mod
./gradlew debugClient                    # the same, with a debugger port on 5005
./gradlew genIntellijRuns                # IntelliJ IDEA run configurations (genEclipseRuns for Eclipse)
```

`runClient` starts **the Stein installed on your machine** (the one the Stein Client or the installer made from your own copy of the game) with a game folder of the project's, `build/run`. Its `mods` folder holds your mod and the `.steinmod` files of `modsDir` (or `-Pstein.mods=<folder>`), refreshed on every run. Nothing in your installation is copied or changed. Install Stein and start the game once before the first `runClient`.

From IntelliJ IDEA, run or **debug** the `runClient` task: debugging attaches the IDE to the game, with breakpoints in your code. Any other debugger can attach to `debugClient` on port 5005 (`-Pstein.debugSuspend=true` waits for it). The game runs the built `.steinmod`, so a code change needs a new run.

## Read the game's code

```sh
./gradlew genSources
```

decompiles the game with readable names so the IDE can show it, then reload the Gradle project. It stays on your machine: never commit or ship it.

## When something goes wrong

- **"reference(s) to the game that do not exist"** at build: a name that is not in 1.8.9, or a typo; the message names it.
- **"problem(s) in the mixins"** at build: a missing game member (with the closest names), a method with overloads and no descriptor, or a Stein class as target.
- **A mixin target "rewritten by Stein"** at startup: see the [rewritten-targets table](api:targets).
- **Mod greyed out in the list:** the reason is next to it. The stack trace of a mod that failed to load is in `logs/latest.log`.
- **F3** shows what each mod costs per frame ("Mod time"): keep yours low.
