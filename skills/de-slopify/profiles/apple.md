# Profile: apple

SwiftUI on iOS, iPadOS, macOS, watchOS, tvOS and visionOS. UIKit and AppKit views follow the same table by reading; the scanner knows only SwiftUI.

## Rules and tokens

Look for design rules in the project's documentation. Tokens usually live in a `Theme`, `DesignSystem` or `Tokens` folder and in the asset catalog. Pass their name to the scanner: `--token Spacing`. The names `theme.` and `tokens.` are known.

No tokens: semantic colors (`.primary`, `.secondary`, `Color(.systemBackground)` on iOS, `Color(nsColor: .windowBackgroundColor)` on macOS, `.tint`), text styles (`.title`, `.body`), and default spacing (`.padding()` with no number).

## Reading the tells

| Tell | Here |
|---|---|
| 2 shadow | `.shadow(` on content. Lift usually belongs to the system's sheets and popovers |
| 3 blur | `Material` and `.glassEffect` are right on bars and floating controls, wrong under long content |
| 6 loop | `.repeatForever`; prefer `.symbolEffect` tied to a value, and read `accessibilityReduceMotion` |
| 8 font | Text styles with clear roles are exempt. `.system(size:)` with a fixed number does not follow Dynamic Type |
| 9 chart | Swift Charts: `.chartForegroundStyleScale` or `.foregroundStyle` from the tokens |
| 12 card | `List`, `Form` and `Section` already group; a rounded background around them is one card too many |
| 13 radius | Use the system shapes: `.capsule`, `ButtonBorderShape`, `ContainerRelativeShape` for nested corners |
| 17 emoji | SF Symbols through `Label` or `Image(systemName:)`. Check that the symbol exists in the minimum system version |

## Capture

Any of: an Xcode preview, `xcrun simctl io booted screenshot <file>` with the app on that screen, or a window capture on macOS. Dark: `xcrun simctl ui booted appearance dark`. Text size: `xcrun simctl ui booted content_size accessibility-extra-extra-extra-large`. Put both back afterwards.

## Validate

The build command the project documents, else `xcodebuild build` with its scheme, or `swift build` for a package. Outside macOS: not built, say so.
