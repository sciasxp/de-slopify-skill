# de-slopify

[![CI](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml)

[English](README.md) · [Español](README.es.md) · **Português (Brasil)**

Uma skill de agente que audita uma tela existente em busca das marcas conhecidas de design gerado por IA, como botões com gradiente, emojis como ícones e tudo dentro de cartões, e corrige uma por vez.

## Início rápido

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh
```

Reinicie o agente e peça a skill pelo nome. No Claude Code:

```text
/de-slopify Views/LibraryView.swift
/de-slopify só audite a página de preços
```

Ela audita primeiro e pergunta até onde ir antes de editar, a menos que você já tenha pedido as correções. Peça em qualquer idioma.

## O que a torna diferente

- **Dá nome à marca.** São 18, cada uma com o motivo de parecer artificial, quando é aceitável e a correção. "Deixe com menos cara de IA" não é instrução.
- **Candidato não é problema.** O scanner aponta; o agente julga pelas exceções e pelas regras de design do seu projeto, que prevalecem.
- **Remove antes de acrescentar.** Os valores passam pelos seus tokens, e comportamento, informação e acessibilidade ficam.
- **Não inventa um visual.** Quando a tela precisa de uma direção, ela pede uma a você.

## Onde roda

A skill não depende de outra skill nem de um agente específico. O perfil vem do código:

| Perfil | Cobre | Scanner |
|---|---|---|
| `apple` | SwiftUI | sim |
| `android` | Jetpack Compose | sim |
| `web` | HTML, CSS, Tailwind, React, Vue, Svelte, Astro | sim |
| `generic` | Flutter, React Native, qualquer outra, ou só um trecho ou uma captura | não: o agente lê o código |

O scanner precisa de Node 18+ em macOS, Linux ou Windows, sem pacotes. Sem Node, ou sem como rodar o app, a skill segue pela leitura e diz o que não conferiu.

## Instalação

O início rápido instala em todos os agentes suportados que encontrar. `./install.sh --list` mostra o que ele vê.

<details>
<summary>Outras formas de instalar</summary>

Só nos agentes escolhidos:

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --agent claude,codex
```

A partir de um clone; `--link` cria um symlink para a skill, então um `git pull` atualiza todos os agentes:

```sh
git clone https://github.com/sciasxp/de-slopify-skill.git
cd de-slopify-skill
./install.sh --link
```

Com o [skillshare](https://github.com/runkids/skillshare):

```sh
skillshare install sciasxp/de-slopify-skill
```

</details>

<details>
<summary>Agentes suportados</summary>

| Agente | `--agent` | Pasta de skills |
|---|---|---|
| Claude Code | `claude` | `$CLAUDE_CONFIG_DIR/skills`, senão `~/.claude/skills` |
| Codex CLI | `codex` | `~/.agents/skills` |
| pi | `pi` | `~/.pi/agent/skills` |
| OpenCode | `opencode` | `$XDG_CONFIG_HOME/opencode/skills`, senão `~/.config/opencode/skills` |
| Gemini CLI | `gemini` | `~/.gemini/skills` (ative a configuração experimental de Agent Skills) |
| Hermes | `hermes` | `~/.hermes/skills` |
| compartilhada | `agents` | `~/.agents/skills`, a pasta do Codex, para outros agentes que a leem (nunca escolhida automaticamente) |
| qualquer outro | `--dir PATH` | `PATH/de-slopify` |

Um agente conta como encontrado quando a pasta de configuração dele existe (`$CODEX_HOME`, senão `~/.codex`, para o Codex) ou o comando dele está no `PATH`. O Hermes conta só pela pasta.

</details>

<details>
<summary>Opções e desinstalação</summary>

| Opção | Efeito |
|---|---|
| `-a, --agent LIST` | Agentes separados por vírgula (veja a tabela acima). |
| `--all` | Todos os agentes, exceto `agents`. |
| `-d, --dir PATH` | Instala também em `PATH/de-slopify`. Pode repetir. |
| `--link` | Cria um symlink para o checkout em vez de copiar. |
| `--auto-update` | Com `--link`: faz pull do checkout todo dia. Removido pelo `--uninstall`. |
| `-f, --force` | Substitui uma pasta `de-slopify` que este instalador não criou. |
| `--uninstall` | Remove a skill dos agentes selecionados. |
| `-n, --dry-run` | Mostra o que faria. |
| `--ref REF` | Branch ou tag a baixar (forma de uma linha). |

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --uninstall
```

O instalador só substitui o que ele mesmo criou. Ele reconhece uma cópia por um arquivo marcador e um link pelo alvo que registrou ao lado. Qualquer outra coisa, como um link de um gerenciador de skills, fica intocada, a menos que você passe `--force`. Selecionar `codex` também remove uma cópia que versões antigas deixaram em `~/.codex/skills`.

Ele precisa de um `sh` POSIX. A forma de uma linha também precisa de `curl` e `tar`. No Windows, rode pelo WSL ou pelo Git Bash.

Para instalar sem shell, copie `skills/de-slopify` para a pasta de skills do seu agente.

</details>

## Atualização

| Instalada com | Para atualizar |
|---|---|
| o comando de uma linha (uma cópia) | rode o comando de novo |
| `--link` (um clone) | `git pull` no clone |
| `--link --auto-update` | nada: o clone faz pull todo dia às 09:00 (launchd no macOS, cron nos outros) |

```sh
./install.sh --link --auto-update   # a partir do clone; --list mostra o estado, --uninstall desliga
```

Depois, reinicie o agente: as skills são carregadas na inicialização.

## Por dentro da skill

```
skills/de-slopify/
  SKILL.md              os passos: ver, varrer, auditar, escolher o nível, corrigir, conferir
  references/tells.md   as 18 marcas
  profiles/             apple, android, web, generic: tokens, leitura das marcas, captura, validação
  scripts/              o scanner, com um arquivo de regras por perfil
```

As instruções da skill estão em inglês porque quem as lê é o agente.

## Desenvolvimento

```sh
node --test tests/static.test.mjs            # scanner nas fixtures, estrutura, independência
UPDATE=1 node --test tests/static.test.mjs   # o mesmo, regravando a saída esperada
tests/install.sh                             # instalador em um HOME descartável
```

O CI roda tudo em Linux e Windows (o instalador só em Linux), mais o `shellcheck`. No macOS, rode à mão antes do push. Para incluir uma stack, acrescente um perfil, um arquivo de regras e uma fixture com a saída esperada.

## Licença

[MIT](LICENSE)
