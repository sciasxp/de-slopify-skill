# de-slopify

[![CI](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml)

**English** · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

An agent skill that audits an existing screen for the named tells of AI-generated design, such as gradient buttons, emoji icons and everything in cards, and fixes them one at a time.

## Quick start

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh
```

Restart your agent and ask for the skill by name. In Claude Code:

```text
/de-slopify Views/LibraryView.swift
/de-slopify only audit the pricing page
```

It audits first and asks how far to go before editing, unless you already asked for the fixes. Ask in any language.

## What makes it different

- **It names the tell.** There are 18, each with why it reads as slop, when it is fine, and the fix. "Make it look less AI" is not an instruction.
- **A hit is not a finding.** The scanner nominates; the agent judges against the exemptions and your project's own design rules, which win.
- **It removes before it adds.** Values go through your tokens, and behavior, information and accessibility stay.
- **It does not invent a look.** When the screen needs a direction, it asks you for one.

## Where it runs

The skill does not depend on any other skill or on a given agent. The profile comes from the code:

| Profile | Covers | Scanner |
|---|---|---|
| `apple` | SwiftUI | yes |
| `android` | Jetpack Compose | yes |
| `web` | HTML, CSS, Tailwind, React, Vue, Svelte, Astro | yes |
| `generic` | Flutter, React Native, anything else, or just a snippet or a screenshot | no: the agent reads the code |

The scanner needs Node 18+ on macOS, Linux or Windows, with no packages. Without Node, or without a way to run the app, the skill goes on by reading and says what it did not check.

## Install

The quick start installs into every supported agent it finds. `./install.sh --list` shows what it sees.

<details>
<summary>Other ways to install</summary>

Into chosen agents only:

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --agent claude,codex
```

From a clone; `--link` symlinks the skill, so `git pull` updates every agent:

```sh
git clone https://github.com/sciasxp/de-slopify-skill.git
cd de-slopify-skill
./install.sh --link
```

With [skillshare](https://github.com/runkids/skillshare):

```sh
skillshare install sciasxp/de-slopify-skill
```

</details>

<details>
<summary>Supported agents</summary>

| Agent | `--agent` | Skills folder |
|---|---|---|
| Claude Code | `claude` | `$CLAUDE_CONFIG_DIR/skills`, else `~/.claude/skills` |
| Codex CLI | `codex` | `~/.agents/skills` |
| pi | `pi` | `~/.pi/agent/skills` |
| OpenCode | `opencode` | `$XDG_CONFIG_HOME/opencode/skills`, else `~/.config/opencode/skills` |
| Gemini CLI | `gemini` | `~/.gemini/skills` (turn on its experimental Agent Skills setting) |
| Hermes | `hermes` | `~/.hermes/skills` |
| shared | `agents` | `~/.agents/skills`, the Codex folder, for other agents that read it (never picked automatically) |
| anything else | `--dir PATH` | `PATH/de-slopify` |

An agent counts as found when its config folder exists (`$CODEX_HOME`, else `~/.codex`, for Codex) or its command is on `PATH`. Hermes counts by its folder only.

</details>

<details>
<summary>Options and uninstall</summary>

| Option | Effect |
|---|---|
| `-a, --agent LIST` | Comma-separated agents (see the table above). |
| `--all` | Every agent except `agents`. |
| `-d, --dir PATH` | Also install into `PATH/de-slopify`. Repeatable. |
| `--link` | Symlink to the checkout instead of copying. |
| `--auto-update` | With `--link`: pull the checkout daily. Removed by `--uninstall`. |
| `-f, --force` | Replace an `de-slopify` folder this installer did not create. |
| `--uninstall` | Remove the skill from the selected agents. |
| `-n, --dry-run` | Show what would happen. |
| `--ref REF` | Branch or tag to download (one-line form). |

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --uninstall
```

The installer only replaces what it created. It recognises a copy by a marker file and a link by the target it recorded beside it. Anything else, such as a link from a skill manager, is left alone unless you pass `--force`. Selecting `codex` also removes a copy that older versions left in `~/.codex/skills`.

It needs a POSIX `sh`. The one-line form also needs `curl` and `tar`. On Windows, run it from WSL or Git Bash.

To install without a shell, copy `skills/de-slopify` into your agent's skills folder.

</details>

## Update

| Installed with | To update |
|---|---|
| the one-liner (a copy) | run the one-liner again |
| `--link` (a clone) | `git pull` in the clone |
| `--link --auto-update` | nothing: the clone pulls daily at 09:00 (launchd on macOS, cron elsewhere) |

```sh
./install.sh --link --auto-update   # from the clone; --list shows it, --uninstall turns it off
```

Restart the agent afterwards: skills load at startup.

## Inside the skill

```
skills/de-slopify/
  SKILL.md              the steps: see, scan, audit, pick the level, fix, verify
  references/tells.md   the 18 tells
  profiles/             apple, android, web, generic: tokens, reading of the tells, capture, validation
  scripts/              the scanner, with one rule file per profile
```

The skill's instructions are in English because the agent reads them.

## Development

```sh
node --test tests/static.test.mjs            # scanner on fixtures, structure, independence
UPDATE=1 node --test tests/static.test.mjs   # the same, rewriting the expected output
tests/install.sh                             # installer in a throwaway HOME
```

CI runs them on Linux and Windows (the installer on Linux only), plus `shellcheck`. On macOS, run them by hand before a push. To add a stack, add a profile, a rule file and a fixture with its expected output.

## License

[MIT](LICENSE)
