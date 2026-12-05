---
title: "Primeiros passos"
summary: "Do template do SDK a um .steinmod no jogo."
---

Você precisa do **Java 25** e do **Minecraft 1.8.9** instalados (o SDK usa a sua própria cópia do jogo; nada da Mojang é distribuído). Os mods são Java 25: records, tipos sealed, padrões no `switch` e text blocks funcionam no jogo.

## 1. Comece pelo template

Baixe o `stein-mod-template.zip` da [última release do SDK](https://github.com/Stein-Project/sdk/releases/latest) e descompacte. É um projeto Gradle comum, com o plugin `dev.xavier.stein.mod`:

```groovy file=sdk:template/settings.gradle
```

```groovy file=sdk:template/build.gradle
```

O primeiro build prepara o jogo para compilar, uma vez por máquina, em `~/.stein-sdk`: o jogo com os nomes legíveis (MCP) e os membros privados abertos, então você escreve `mc.thePlayer` e lê campos privados sem reflexão.

## 2. O manifesto

Todo mod tem um [`steinmod.json`](api:steinmod) na raiz dos recursos. O do template:

```json file=sdk:template/src/main/resources/steinmod.json
```

`entry` é a sua classe que implementa [`SteinMod`](api:SteinMod). `loader` é o Stein Loader mais antigo em que o mod roda: o `@Experimental(since = …)` mais novo da API que você usa.

## 3. O primeiro listener

Registre os listeners no construtor da classe de entrada: o Loader sabe que são seus, para todos quando o mod é desligado e conta o tempo deles para o seu mod no F3. Este, do mod de teste de eventos do Loader, põe uma linha embaixo do tooltip de cada item:

```java file=loader:test/mods/eventtest/src/dev/xavier/stein/eventtest/EventTest.java from="Events.on(Tooltip.class"
```

## 4. Compile e jogue

```sh
./gradlew build        # build/libs/<Nome>.steinmod
./gradlew runClient    # joga com o Stein e o seu mod (veja Rodar e depurar)
./gradlew installMod   # ou copia para .minecraft/mods
```

O mod aparece na lista de mods do Stein Loader (a aba Stein Loader do menu de pausa), com o motivo ao lado se não carregou.
