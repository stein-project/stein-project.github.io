---
title: "Getting started"
summary: "From the SDK template to a .steinmod in the game."
---

You need **Java 25** and **Minecraft 1.8.9** installed (the SDK uses your own copy of the game; nothing from Mojang is shipped). Mods are Java 25: records, sealed types, `switch` patterns and text blocks all work in game.

## 1. Start from the template

Download `stein-mod-template.zip` from the [latest SDK release](https://github.com/Stein-Project/sdk/releases/latest) and unzip it. It is an ordinary Gradle project with the plugin `dev.xavier.stein.mod`:

```groovy file=sdk:template/settings.gradle
```

```groovy file=sdk:template/build.gradle
```

The first build prepares the game for compiling, once per machine, in `~/.stein-sdk`: the game with readable (MCP) names and its private members opened, so you write `mc.thePlayer` and read private fields without reflection.

## 2. The manifest

Every mod has a [`steinmod.json`](api:steinmod) at the root of its resources. The template's:

```json file=sdk:template/src/main/resources/steinmod.json
```

`entry` is your class implementing [`SteinMod`](api:SteinMod). `loader` is the oldest Stein Loader your mod runs on: the newest `@Experimental(since = …)` of the API you use.

## 3. Your first listener

Register listeners in your entry class's constructor: the Loader knows they are yours, stops them when your mod is turned off, and counts their time for your mod in F3. This one, from the Loader's event test mod, adds a line under every item's tooltip:

```java file=loader:test/mods/eventtest/src/dev/xavier/stein/eventtest/EventTest.java from="Events.on(Tooltip.class"
```

## 4. Build and play

```sh
./gradlew build        # build/libs/<Name>.steinmod
./gradlew runClient    # play with Stein and your mod (see Running and debugging)
./gradlew installMod   # or copy it into .minecraft/mods
```

Your mod shows up in the Stein Loader mod list (the pause menu's Stein Loader tab), with the reason next to it if it did not load.
