---
title: "Rodar e depurar"
summary: "runClient, debugClient, genSources e as configurações de execução da IDE."
---

O script de build do template lista as tarefas que você vai usar:

```groovy file=sdk:template/build.gradle
```

## Jogue pelo Gradle ou pela IDE

```sh
./gradlew runClient                      # compila e joga com o Stein e este mod
./gradlew debugClient                    # o mesmo, com uma porta de depuração na 5005
./gradlew genIntellijRuns                # configurações de execução do IntelliJ IDEA (genEclipseRuns no Eclipse)
```

O `runClient` abre **o Stein instalado na sua máquina** (o que o Stein Client ou o instalador montou a partir da sua cópia do jogo) com uma pasta de jogo do projeto, `build/run`. A pasta `mods` dela tem o seu mod e os `.steinmod` de `modsDir` (ou `-Pstein.mods=<pasta>`), renovados a cada execução. Nada da sua instalação é copiado ou alterado. Instale o Stein e abra o jogo uma vez antes do primeiro `runClient`.

No IntelliJ IDEA, rode ou **depure** a tarefa `runClient`: depurar liga a IDE ao jogo, com breakpoints no seu código. Qualquer outro depurador se conecta ao `debugClient` na porta 5005 (`-Pstein.debugSuspend=true` espera por ele). O jogo roda o `.steinmod` compilado, então uma mudança no código pede uma nova execução.

## Leia o código do jogo

```sh
./gradlew genSources
```

descompila o jogo com nomes legíveis para a IDE mostrar; depois recarregue o projeto Gradle. Fica só na sua máquina: nunca commite nem distribua.

## Quando algo dá errado

- **"reference(s) to the game that do not exist"** no build: um nome que não existe no 1.8.9, ou um erro de digitação; a mensagem diz qual.
- **"problem(s) in the mixins"** no build: um membro do jogo que não existe (com os nomes mais próximos), um método com sobrecargas sem descritor, ou uma classe do Stein como alvo.
- **Um alvo de mixin "rewritten by Stein"** ao abrir o jogo: veja a [tabela de métodos reescritos](api:targets).
- **Mod acinzentado na lista:** o motivo está ao lado. O stack trace de um mod que não carregou está em `logs/latest.log`.
- **F3** mostra quanto cada mod custa por quadro ("Mod time"): mantenha o seu baixo.
