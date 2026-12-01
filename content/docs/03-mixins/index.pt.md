---
title: "Escrevendo um mixin"
summary: "Mixins com nomes legíveis, o refmap automático, métodos reescritos, prioridade e o que não pode."
---

O Stein usa a biblioteca [Mixin](https://github.com/SpongePowered/Mixin/wiki) com a [MixinExtras](https://github.com/LlamaLad7/MixinExtras/wiki); a documentação delas vale como está. O template tem um mixin, que esconde a mira enquanto uma tela está aberta:

```java file=sdk:template/src/main/java/com/example/examplemod/mixin/GuiIngameMixin.java from="@Mixin(GuiIngame.class)"
```

1. Ponha os mixins num **pacote só deles**, dentro do pacote do mod.
2. Liste-os numa config na raiz dos recursos, `<seu-id>.mixins.json`:

```json file=sdk:template/src/main/resources/examplemod.mixins.json
```

3. Cite a config no `steinmod.json` (`"mixins": ["examplemod.mixins.json"]`) e ponha `"loader"` em `0.2.0` ou mais novo.

## Nomes: o refmap é automático

Escreva os mesmos nomes MCP legíveis do resto do código, tanto em literais de classe quanto em strings (`method = "showCrosshair"`). No build, o SDK os traduz para os nomes do jogo, escreve o `<seu-id>.refmap.json` e põe o `refmap` em cada config. Nunca escreva um refmap à mão.

Todo nome é conferido no build: um método que não existe para o build com os nomes mais próximos. Um método com sobrecargas precisa do descritor (`"drawString(Ljava/lang/String;III)I"`); seletores com expressão regular não são traduzidos.

## Métodos que o Stein reescreveu

O Stein adapta parte do jogo na instalação: corpos que substituiu, chamadas que redirecionou e o desenho que o Stein GFX faz sozinho. Um mixin num deles mudaria código que nunca roda, então o Loader confere cada mixin ao abrir o jogo e para o mod com uma mensagem que cita o método e o que usar no lugar. A lista completa é a [tabela de métodos reescritos](api:targets).

## O que mais saber

- **As classes do próprio Stein** (`dev.xavier.stein.*`) não podem ser alvo de mixin: mudam a cada versão. Use os eventos e serviços.
- **Um mixin que falha para só o mod dele.** Uma injeção que lança exceção durante o jogo suspende o próprio mod, e a lista de mods diz por quê.
- **Prioridade.** Dois mods injetando no mesmo lugar são aplicados pela `"priority"`: a maior é aplicada depois, então vê o que as menores fizeram. `@Overwrite` e `@Redirect` em conflito são avisados, com os dois mods.
- **As mesmas regras do resto do mod.** Desenhe só pela API do Stein (sem OpenGL direto), mantenha baratos os handlers que rodam a cada quadro e prefixe os handlers com o id do mod (`examplemod$…`): eles viram membros da classe do jogo, ao lado dos de outros mods.
- **Um mod feito só de mixins** pode compilar só contra o núcleo do Loader: `stein { loaderApi = false }`.
