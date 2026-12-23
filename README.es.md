# de-slopify

[![CI](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/sciasxp/de-slopify-skill/actions/workflows/ci.yml)

[English](README.md) · **Español** · [Português (Brasil)](README.pt-BR.md)

Una skill de agente que audita una pantalla existente en busca de las señales conocidas del diseño generado por IA, como botones con degradado, emojis como iconos y todo dentro de tarjetas, y las corrige una por una.

## Inicio rápido

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh
```

Reinicia el agente y pide la skill por su nombre. En Claude Code:

```text
/de-slopify Views/LibraryView.swift
/de-slopify solo audita la página de precios
```

Primero audita y pregunta hasta dónde llegar antes de editar, salvo que ya hayas pedido las correcciones. Pide en cualquier idioma.

## Qué la hace diferente

- **Pone nombre a la señal.** Son 18, cada una con el motivo por el que parece artificial, cuándo es aceptable y la corrección. "Que parezca menos de IA" no es una instrucción.
- **Un candidato no es un problema.** El escáner señala; el agente juzga según las excepciones y las reglas de diseño de tu proyecto, que prevalecen.
- **Quita antes de añadir.** Los valores pasan por tus tokens, y el comportamiento, la información y la accesibilidad se mantienen.
- **No inventa un estilo.** Cuando la pantalla necesita una dirección, te la pide.

## Dónde funciona

La skill no depende de otra skill ni de un agente concreto. El perfil sale del código:

| Perfil | Cubre | Escáner |
|---|---|---|
| `apple` | SwiftUI | sí |
| `android` | Jetpack Compose | sí |
| `web` | HTML, CSS, Tailwind, React, Vue, Svelte, Astro | sí |
| `generic` | Flutter, React Native, cualquier otra, o solo un fragmento o una captura | no: el agente lee el código |

El escáner necesita Node 18+ en macOS, Linux o Windows, sin paquetes. Sin Node, o sin forma de ejecutar la app, la skill sigue leyendo el código y dice lo que no comprobó.

## Instalación

El inicio rápido instala en todos los agentes compatibles que encuentre. `./install.sh --list` muestra lo que ve.

<details>
<summary>Otras formas de instalar</summary>

Solo en los agentes elegidos:

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --agent claude,codex
```

Desde un clon; `--link` crea un symlink a la skill, así que un `git pull` actualiza todos los agentes:

```sh
git clone https://github.com/sciasxp/de-slopify-skill.git
cd de-slopify-skill
./install.sh --link
```

Con [skillshare](https://github.com/runkids/skillshare):

```sh
skillshare install sciasxp/de-slopify-skill
```

</details>

<details>
<summary>Agentes compatibles</summary>

| Agente | `--agent` | Carpeta de skills |
|---|---|---|
| Claude Code | `claude` | `$CLAUDE_CONFIG_DIR/skills`, si no `~/.claude/skills` |
| Codex CLI | `codex` | `~/.agents/skills` |
| pi | `pi` | `~/.pi/agent/skills` |
| OpenCode | `opencode` | `$XDG_CONFIG_HOME/opencode/skills`, si no `~/.config/opencode/skills` |
| Gemini CLI | `gemini` | `~/.gemini/skills` (activa su ajuste experimental de Agent Skills) |
| Hermes | `hermes` | `~/.hermes/skills` |
| compartida | `agents` | `~/.agents/skills`, la carpeta de Codex, para otros agentes que la leen (nunca se elige automáticamente) |
| cualquier otro | `--dir PATH` | `PATH/de-slopify` |

Un agente cuenta como encontrado cuando existe su carpeta de configuración (`$CODEX_HOME`, si no `~/.codex`, para Codex) o su comando está en el `PATH`. Hermes cuenta solo por su carpeta.

</details>

<details>
<summary>Opciones y desinstalación</summary>

| Opción | Efecto |
|---|---|
| `-a, --agent LIST` | Agentes separados por comas (mira la tabla de arriba). |
| `--all` | Todos los agentes excepto `agents`. |
| `-d, --dir PATH` | Instala también en `PATH/de-slopify`. Se puede repetir. |
| `--link` | Crea un symlink al checkout en lugar de copiar. |
| `--auto-update` | Con `--link`: hace pull del checkout cada día. Lo quita `--uninstall`. |
| `-f, --force` | Reemplaza una carpeta `de-slopify` que este instalador no creó. |
| `--uninstall` | Quita la skill de los agentes seleccionados. |
| `-n, --dry-run` | Muestra lo que haría. |
| `--ref REF` | Rama o tag a descargar (forma de una línea). |

```sh
curl -fsSL https://raw.githubusercontent.com/sciasxp/de-slopify-skill/main/install.sh | sh -s -- --uninstall
```

El instalador solo reemplaza lo que él mismo creó. Reconoce una copia por un archivo marcador y un enlace por el destino que registró a su lado. Cualquier otra cosa, como un enlace de un gestor de skills, queda intacta a menos que pases `--force`. Elegir `codex` también quita una copia que versiones antiguas dejaron en `~/.codex/skills`.

Necesita un `sh` POSIX. La forma de una línea también necesita `curl` y `tar`. En Windows, ejecútalo desde WSL o Git Bash.

Para instalar sin shell, copia `skills/de-slopify` a la carpeta de skills de tu agente.

</details>

## Actualización

| Instalada con | Para actualizar |
|---|---|
| el comando de una línea (una copia) | vuelve a ejecutarlo |
| `--link` (un clon) | `git pull` en el clon |
| `--link --auto-update` | nada: el clon hace pull cada día a las 09:00 (launchd en macOS, cron en los demás) |

```sh
./install.sh --link --auto-update   # desde el clon; --list muestra el estado, --uninstall lo apaga
```

Después, reinicia el agente: las skills se cargan al iniciar.

## Por dentro de la skill

```
skills/de-slopify/
  SKILL.md              los pasos: ver, escanear, auditar, elegir el nivel, corregir, comprobar
  references/tells.md   las 18 señales
  profiles/             apple, android, web, generic: tokens, lectura de las señales, captura, validación
  scripts/              el escáner, con un archivo de reglas por perfil
```

Las instrucciones de la skill están en inglés porque quien las lee es el agente.

## Desarrollo

```sh
node --test tests/static.test.mjs            # escáner en las fixtures, estructura, independencia
UPDATE=1 node --test tests/static.test.mjs   # lo mismo, regrabando la salida esperada
tests/install.sh                             # instalador en un HOME desechable
```

El CI ejecuta todo en Linux y Windows (el instalador solo en Linux), además de `shellcheck`. En macOS, ejecútalo a mano antes del push. Para añadir un stack, agrega un perfil, un archivo de reglas y una fixture con su salida esperada.

## Licencia

[MIT](LICENSE)
