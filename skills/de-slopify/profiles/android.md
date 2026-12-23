# Profile: android

Jetpack Compose, including Compose Multiplatform UI. XML layouts follow the same table by reading; the scanner knows only Kotlin.

## Rules and tokens

Look for design rules in the project's documentation. Tokens usually live in `ui/theme` (`Color.kt`, `Type.kt`, `Shape.kt`) or a design system module. `MaterialTheme`, `Dimens` and `Spacing` are known to the scanner; pass others with `--token`.

No tokens: `MaterialTheme.colorScheme`, `.typography` and `.shapes`, and spacing in steps of 4 dp.

## Reading the tells

| Tell | Here |
|---|---|
| 2 shadow | `.shadow(` with a large elevation or a colored shadow. Material's tonal elevation is exempt |
| 3 blur | `Modifier.blur` blurs the element itself, not what is behind it, and does nothing before Android 12 |
| 6 loop | `infiniteRepeatable`, `rememberInfiniteTransition`; check the system's animator duration scale |
| 7 palette | The purple of the project template (`Purple40`, `Purple80`, `0xFF6650a4`) left in place is this tell. Dynamic color is exempt |
| 8 font | Sizes come from `MaterialTheme.typography`, in `sp` |
| 12 card | `Card` around every `LazyColumn` item: use `ListItem` and dividers |
| 13 radius | `MaterialTheme.shapes` by role instead of `RoundedCornerShape(n.dp)` everywhere |
| 17 emoji | One icon set through `Icon`, with `contentDescription` when it stands alone |

## Capture

A Compose preview, or `adb exec-out screencap -p > <file>` with the app on that screen. Dark: `adb shell cmd uimode night yes`. Text size: `adb shell settings put system font_scale 2.0`. Read the current values first and put them back afterwards.

## Validate

The task the project documents, else `./gradlew assembleDebug` for the app or module that holds the screen.
