# Profile: web

HTML and CSS, Sass, Less, Tailwind, React, Vue, Svelte, Astro. React Native uses the same file extensions but is not this profile: use [generic](generic.md).

## Rules and tokens

Look for design rules in the project's documentation. Tokens are CSS custom properties, Sass variables, the Tailwind theme or a theme object. The scanner treats `var(--x)`, `$x`, `theme(` and `theme.x` as tokens, and a `--x:` line as a definition. It still reports a violet value in a definition, because that is where the palette is decided.

No tokens: use the values already most frequent in the page. For a single page, custom properties in `:root` are enough.

## Reading the tells

| Tell | Here |
|---|---|
| 1 gradient | `background-clip: text` with a gradient on a headline is the same tell |
| 2 shadow | Tailwind `shadow-lg` and above, or several `box-shadow` layers |
| 3 blur | `backdrop-filter` on a sticky header over scrolling content is exempt |
| 6 loop | `infinite`, `animate-pulse`, `animate-bounce`. A loading skeleton is exempt. Respect `prefers-reduced-motion` |
| 8 font | Inter, Roboto or Poppins with nothing done to them. A new family must be licensed, and loaded without shifting the layout |
| 9 chart | The sample colors of the chart library, such as `#8884d8` and `#82ca9d` |
| 12 card | `border` plus `rounded` plus `shadow` on every block; a component library's `Card` as a layout wrapper |
| 15 layout | Centered hero, two buttons, three equal columns with an icon on top |
| 16 accent bar | `border-left` or `border-l-4`. A quotation in running text is exempt |
| 17 emoji | Inline SVG from the project's set, `aria-hidden` beside text, a name when alone |

## Capture

Any browser: the project's own browser tests, Playwright if installed, or a manual screenshot. Capture a phone width (375 px) and a desktop width. Dark: emulate `prefers-color-scheme`, or the site's own switch.

## Validate

The project's build, type check and lint scripts. A static page has no build: open it and look for console errors.
