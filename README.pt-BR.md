# de-slopify

[![CI](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml)

[English](README.md) · [Español](README.es.md) · **Português (Brasil)**

Uma skill de agente que encontra as marcas conhecidas de design gerado por IA em uma tela existente e corrige uma por vez.

![A mesma biblioteca de livros antes e depois: seis marcas identificadas removidas, mesmos livros e ações](assets/before-after.svg)

Ilustração. Mesmo conteúdo e mesmas ações, sem as marcas. [Veja as 18](skills/de-slopify/references/tells.md) (em inglês).

## Comece

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh
```

Reinicie o agente e, no Claude Code (em outro agente, peça a skill pelo nome):

```text
/de-slopify Views/LibraryView.swift
/de-slopify só audite a página de preços
```

## Como funciona

```mermaid
flowchart LR
  A[Ver a tela] --> B[Escanear] --> C[Auditar 18 marcas] --> D{{Você escolhe até onde ir}} --> E[Corrigir uma a uma] --> F[Conferir]
```

O scanner só sugere; o agente julga, e as regras de design do seu projeto prevalecem. Se você já pediu as correções, ela não para para perguntar. Ela nunca inventa um visual: quando falta uma direção, pergunta a você.

## Onde roda

| UI | Scanner |
|---|---|
| SwiftUI | sim |
| Jetpack Compose | sim |
| HTML, CSS, Tailwind, React, Vue, Svelte, Astro | sim |
| Qualquer outra, um trecho ou uma captura | não: o agente lê o código |

O scanner precisa de Node 18+. Sem ele, a skill funciona lendo o código e diz o que não conferiu.

<details>
<summary>Opções de instalação</summary>

O comando acima instala em todos os agentes que encontrar: Claude Code, Codex, pi, OpenCode, Gemini CLI, Hermes. Para atualizar, rode de novo e reinicie o agente. No Gemini CLI, ative a configuração experimental Agent Skills.

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --agent claude,codex   # só nos agentes escolhidos
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --dir PATH             # qualquer pasta de skills
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --uninstall            # remover
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --help                 # todas as opções e pastas
```

A partir de um clone, `git pull` atualiza todos os agentes; com `--auto-update`, o pull é diário:

```sh
git clone https://github.com/sciasxp/de-slopify-skill.git
cd de-slopify-skill
./install.sh --link
```

Com o [skillshare](https://github.com/runkids/skillshare):

```sh
skillshare install sciasxp/de-slopify-skill
```

O instalador precisa de um `sh` POSIX, `curl` e `tar`; no Windows, use WSL ou Git Bash. Ou copie `skills/de-slopify` para a pasta de skills do agente. Uma pasta que ele não criou fica intacta, a menos que você passe `--force`.

</details>

<details>
<summary>Desenvolvimento</summary>

```sh
node --test tests/static.test.mjs            # scanner e estrutura
UPDATE=1 node --test tests/static.test.mjs   # regrava a saída esperada
tests/install.sh                             # instalador, em um HOME descartável
```

O CI cobre Linux e Windows (o instalador só no Linux). No macOS, rode à mão antes do push. Uma stack nova precisa de um perfil, um arquivo de regras e uma fixture com a saída esperada.

</details>

## Licença

[MIT](LICENSE)
