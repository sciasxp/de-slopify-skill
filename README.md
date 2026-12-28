# de-slopify

[![CI](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml)

**English** · [Español](README.es.md) · [Português (Brasil)](README.pt-BR.md)

An agent skill that finds the named tells of AI-generated design on an existing screen and fixes them one at a time.

![The same book library before and after: six labelled tells removed, same books and actions kept](assets/before-after.svg)

Illustration. Same content and actions, minus the tells. [See all 18](skills/de-slopify/references/tells.md).

## Start

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh
```

Restart your agent, then in Claude Code (or ask any other agent for the skill by name):

```text
/de-slopify Views/LibraryView.swift
/de-slopify only audit the pricing page
```

## How it works

```mermaid
flowchart LR
  A[See the screen] --> B[Scan] --> C[Audit 18 tells] --> D{{You choose how far}} --> E[Fix one by one] --> F[Verify]
```

The scanner only suggests; the agent judges, and your project's design rules win. If you already asked for the fixes, it does not stop to ask. It never invents a look: when a direction is needed, it asks you.

## Where it runs

| UI | Scanner |
|---|---|
| SwiftUI | yes |
| Jetpack Compose | yes |
| HTML, CSS, Tailwind, React, Vue, Svelte, Astro | yes |
| Anything else, a snippet or a screenshot | no: the agent reads the code |

The scanner needs Node 18+. Without it, the skill still works by reading the code, and says what it did not check.

<details>
<summary>Install options</summary>

The command above installs into every agent it finds: Claude Code, Codex, pi, OpenCode, Gemini CLI, Hermes. Run it again to update, then restart the agent. In Gemini CLI, turn on the experimental Agent Skills setting.

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --agent claude,codex   # chosen agents only
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --dir PATH             # any skills folder
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --uninstall            # remove
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --help                 # all options and folders
```

From a clone, `git pull` updates every agent; add `--auto-update` to pull daily:

```sh
git clone https://github.com/sciasxp/de-slopify-skill.git
cd de-slopify-skill
./install.sh --link
```

With [skillshare](https://github.com/runkids/skillshare):

```sh
skillshare install sciasxp/de-slopify-skill
```

The installer needs a POSIX `sh`, `curl` and `tar`; on Windows, use WSL or Git Bash. Or copy `skills/de-slopify` into your agent's skills folder. A folder it did not create is left alone unless you pass `--force`.

</details>

<details>
<summary>Development</summary>

```sh
node --test tests/static.test.mjs            # scanner and structure
UPDATE=1 node --test tests/static.test.mjs   # rewrite the expected output
tests/install.sh                             # installer, in a throwaway HOME
```

CI covers Linux and Windows (the installer on Linux only). On macOS, run them by hand before a push. A new stack needs a profile, a rule file and a fixture with its expected output.

</details>

## License

[MIT](LICENSE)
