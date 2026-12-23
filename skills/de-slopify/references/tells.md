# The 18 tells

Each one: what it **looks like**, **why** it reads as slop, when it is **exempt**, and the **fix**. The label in `[brackets]` is the scanner's. "Token" means the project's own token, or the platform's semantic value when the project has none; the profile says which.

One tell alone proves nothing about who made the screen. It matters when it hurts the reading or stands where a decision should be.

## Surface and effects

### 1. Gradient and glow buttons `[gradient]` `[neon]`
- **Looks like**: a purple-to-blue or cyan-to-blue fill on every button, with a colored halo.
- **Why**: a default "premium" costume that says nothing about the product. Several on one screen all shout.
- **Exempt**: the gradient belongs to the brand and appears on the single primary action.
- **Fix**: one solid accent for the primary action. Secondary actions plain or outlined. No halo.

### 2. Heavy shadows `[shadow]`
- **Looks like**: large, blurry, dark shadows lifting cards and panels.
- **Why**: depth by default instead of by hierarchy. It looks dirty on dark backgrounds.
- **Exempt**: an element that floats over moving content, or the platform's own elevation.
- **Fix**: delete it and separate with a surface color or spacing. Where lift is needed: small, low opacity, one layer.

### 3. Misused glass `[blur]`
- **Looks like**: a frosted panel over a colorful gradient, holding content that has no reason to float.
- **Why**: blur as decoration instead of as a separator of layers.
- **Exempt**: navigation and controls that float above content, where the platform uses the material.
- **Fix**: keep glass on those controls. Make content surfaces opaque.

### 4. Decorative orbs `[orb]`
- **Looks like**: blurred colored circles behind the content.
- **Why**: filler for an empty background.
- **Exempt**: a documented brand motif.
- **Fix**: delete them. The background can be plain.

### 5. Neon on dark `[neon]`
- **Looks like**: a near-black screen, glowing thin borders, accent glow on text and cards.
- **Why**: the stock "AI product" look: contrast tricks instead of a palette.
- **Exempt**: a theme the user chose, or a product whose documented identity is that.
- **Fix**: the surface and text tokens at legible contrast. The accent only on the active element.

### 6. Endless animation `[loop]`
- **Looks like**: icons or shapes bobbing, pulsing or drifting with no trigger.
- **Why**: motion without meaning, at a cost in battery and attention.
- **Exempt**: progress, loading or recording that ends, with a reduced-motion alternative.
- **Fix**: remove the loop. Animate only in response to a state change, and respect reduced motion.

## Color and type

### 7. A palette nobody picked `[palette]`
- **Looks like**: indigo or violet accents, or beige and amber "warm neutrals", with no origin in the product.
- **Why**: they are the favorites of the model.
- **Exempt**: the brand or a documented theme defines the color.
- **Fix**: change the token, not the view, and recheck contrast. With no documented palette, ask for the brand color: do not choose another favorite. Replace scattered literals with tokens.

### 8. Type without a choice `[font]`
- **Looks like**: one size and weight for title and text, or the usual web default family with nothing done to it.
- **Why**: no typographic decision, so no voice and no hierarchy.
- **Exempt**: the platform's text styles used with clear roles, and system controls.
- **Fix**: few roles, clearly apart in size or weight, defined once. A new family is a level 2 decision. Keep text scaling working.

### 9. Stock chart colors `[chart]`
- **Looks like**: the library's series colors, untouched axes and gridlines.
- **Why**: the chart belongs to the library, not to the product.
- **Exempt**: internal diagnostics.
- **Fix**: series colors from the tokens, thin gridlines, direct labels instead of a legend when they fit.

## Layout and structure

### 10. No visual hierarchy
- **Looks like**: everything with the same weight, size and color; three equally loud buttons.
- **Why**: the reader cannot find the one thing to do.
- **Exempt**: a list or grid of true peers.
- **Fix**: one primary action per screen, the only filled button. Demote the rest. A clear jump between title and body.

### 11. Wordy and dense
- **Looks like**: a paragraph under every control, rows of stats with tiny labels, a badge beside every title.
- **Why**: silence filled with words and widgets.
- **Exempt**: expert tools where density is the job, and legal or safety text.
- **Fix**: the shortest label that works, at most one supporting line. Move rare detail behind a disclosure. Ask before removing a metric or information.

### 12. Everything in cards `[card]`
- **Looks like**: every row, setting and section in its own rounded box, or cards inside cards.
- **Why**: the container replaces a grouping decision.
- **Exempt**: a card that holds one self-contained object or group.
- **Fix**: plain lists, sections, spacing and dividers. Drop the inner card first.

### 13. Rounded everything `[radius]`
- **Looks like**: the same large radius on every control, tag, image and container.
- **Why**: a corner setting applied without regard for the role.
- **Exempt**: radius tokens applied by role, and the platform's own controls.
- **Fix**: radius by role: small for chips, medium for controls and containers, full only for capsules and avatars. An inner corner is never rounder than its container.

### 14. Inconsistent spacing `[spacing]`
- **Looks like**: gaps of 8, 10, 12, 15, 18 and 22 on one screen.
- **Why**: no rhythm, so no grouping.
- **Exempt**: an optical adjustment with a stated reason.
- **Fix**: the project's scale, or a few steps of the platform's. Tight inside a group, loose between groups.

### 15. Boring layout
- **Looks like**: a centered stack inside a centered card, or three equal feature columns.
- **Why**: the safest arrangement, unrelated to the content.
- **Exempt**: system flows where centering is the norm: sign-in sheets, an empty state with one action.
- **Fix**: align to the leading edge, use the width, let the content that matters most run larger.

### 16. Side accent bars `[accent-bar]`
- **Looks like**: a thin colored bar on the edge of notices, rows and callouts.
- **Why**: a shortcut for "this matters" applied to everything.
- **Exempt**: a bar that carries meaning, such as a calendar color or a selected tab.
- **Fix**: remove the bar. Put the color on the icon or the title, with text that says the status.

## Assets and character

### 17. Emoji as icons `[emoji]`
- **Looks like**: 🚀 📦 ✅ in titles, buttons or labels.
- **Why**: they change with the system, ignore color and size, and read as placeholders.
- **Exempt**: content written by users, reactions, a deliberately playful product.
- **Fix**: an icon from the one set the project uses, with an accessible name when it stands alone. Often no icon is needed.

### 18. No material of its own
- **Looks like**: only flat rectangles and circles, or stock illustration, where the product has real content to show.
- **Why**: nothing on the screen could belong only to this product.
- **Exempt**: utility screens such as settings and tools, where plain is the point.
- **Fix**: show the real content: the photo, the cover, the map, the user's data. Do not invent texture or illustration. If there is no material, ask the user for it.
