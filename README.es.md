# de-slopify

[![CI](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml)

[English](README.md) · **Español** · [Português (Brasil)](README.pt-BR.md)

Una skill de agente que encuentra las señales conocidas del diseño generado por IA en una pantalla existente y las corrige una por una.

![La misma biblioteca de libros antes y después: seis señales identificadas eliminadas, mismos libros y acciones](assets/before-after.svg)

Ilustración. Mismo contenido y mismas acciones, sin las señales. [Mira las 18](skills/de-slopify/references/tells.md) (en inglés).

## Empieza

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh
```

Reinicia el agente y, en Claude Code (en otro agente, pide la skill por su nombre):

```text
/de-slopify Views/LibraryView.swift
/de-slopify solo audita la página de precios
```

## Cómo funciona

```mermaid
flowchart LR
  A[Ver la pantalla] --> B[Escanear] --> C[Auditar 18 señales] --> D{{Tú eliges hasta dónde}} --> E[Corregir una a una] --> F[Comprobar]
```

El escáner solo sugiere; el agente juzga, y las reglas de diseño de tu proyecto prevalecen. Si ya pediste las correcciones, no se detiene a preguntar. Nunca inventa un estilo: cuando falta una dirección, te la pide.

## Dónde funciona

| UI | Escáner |
|---|---|
| SwiftUI | sí |
| Jetpack Compose | sí |
| HTML, CSS, Tailwind, React, Vue, Svelte, Astro | sí |
| Cualquier otra, un fragmento o una captura | no: el agente lee el código |

El escáner necesita Node 18+. Sin él, la skill funciona leyendo el código y dice lo que no comprobó.

<details>
<summary>Opciones de instalación</summary>

El comando de arriba instala en todos los agentes que encuentre: Claude Code, Codex, pi, OpenCode, Gemini CLI, Hermes. Para actualizar, ejecútalo de nuevo y reinicia el agente. En Gemini CLI, activa el ajuste experimental Agent Skills.

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --agent claude,codex   # solo en los agentes elegidos
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --dir PATH             # cualquier carpeta de skills
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --uninstall            # quitar
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --help                 # todas las opciones y carpetas
```

Desde un clon, `git pull` actualiza todos los agentes; con `--auto-update`, el pull es diario:

```sh
git clone https://github.com/sciasxp/de-slopify-skill.git
cd de-slopify-skill
./install.sh --link
```

Con [skillshare](https://github.com/runkids/skillshare):

```sh
skillshare install sciasxp/de-slopify-skill
```

El instalador necesita un `sh` POSIX, `curl` y `tar`; en Windows, usa WSL o Git Bash. O copia `skills/de-slopify` a la carpeta de skills de tu agente. Una carpeta que no creó queda intacta, salvo que pases `--force`.

</details>

<details>
<summary>Desarrollo</summary>

```sh
node --test tests/static.test.mjs            # escáner y estructura
UPDATE=1 node --test tests/static.test.mjs   # regraba la salida esperada
tests/install.sh                             # instalador, en un HOME desechable
```

El CI cubre Linux y Windows (el instalador solo en Linux). En macOS, ejecútalo a mano antes del push. Un stack nuevo necesita un perfil, un archivo de reglas y una fixture con su salida esperada.

</details>

## Licencia

[MIT](LICENSE)
