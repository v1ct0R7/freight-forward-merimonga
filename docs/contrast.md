# Contrast

Measured with `node scripts/contrast.mjs` (WCAG 2.x relative-luminance formula) from the colour tokens in `src/index.css`.
Rerun the script after changing a token and paste its output below.

Rules that follow from these numbers:

- Orange text on a light background is always `signal-deep`, never `signal`.
- Text on an orange surface is `ink` (6.46:1). White on `signal` is not used.
- On dark glass (login card, tracking panel), text is white at 85 % or more. 80 % and below fail over the light map.
- The worst backdrop for dark glass is the light map style (white). It is checked here; any lighter style must be rechecked.
- Translucent text on solid `ink` (70–90 %) passes everywhere.
- Automated axe checks (`e2e/a11y.spec.js`) run on every public and portal page; the canvas is excluded because it is decorative and `aria-hidden`.

| Use | Foreground | Background | Ratio | AA normal text (4.5) | AA large / UI (3.0) |
|---|---|---|---|---|---|
| Body text | ink | white | 18.46:1 | pass | pass |
| Body text on fog sections | ink | fog | 16.76:1 | pass | pass |
| Secondary text | nardo-deep | white | 8.11:1 | pass | pass |
| Secondary text on fog | nardo-deep | fog | 7.36:1 | pass | pass |
| Hints, placeholders | nardo | white | 5.43:1 | pass | pass |
| Input borders (non-text, 3:1) | nardo | white | 5.43:1 | pass | pass |
| Orange text on light (signal-deep) | signal-deep | white | 5.18:1 | pass | pass |
| Orange text on fog | signal-deep | fog | 4.70:1 | pass | pass |
| Text on orange buttons (ink) | ink | signal | 6.46:1 | pass | pass |
| White text on ink | white | ink | 18.46:1 | pass | pass |
| White text on graphite | white | graphite | 13.85:1 | pass | pass |
| White text on nardo (service cards) | white | nardo | 5.43:1 | pass | pass |
| White text on nardo-deep (portal sidebar) | white | nardo-deep | 8.11:1 | pass | pass |
| Steel text on ink | steel | ink | 8.10:1 | pass | pass |
| Orange accent on ink | signal | ink | 6.46:1 | pass | pass |
| Success text | success | white | 5.02:1 | pass | pass |
| Error text | danger | white | 6.54:1 | pass | pass |
| Error text on dark | danger-soft | ink | 10.85:1 | pass | pass |
| White 90 % on ink | white 90 % | ink | 15.04:1 | pass | pass |
| White 80 % on ink | white 80 % | ink | 11.97:1 | pass | pass |
| White 70 % on ink | white 70 % | ink | 9.39:1 | pass | pass |
| Glass dark: white on ink 65 % over signal | white | ink 65 % over signal (#65321d) | 10.36:1 | pass | pass |
| Glass dark: white on ink 65 % over white (worst backdrop: light map) | white | ink 65 % over white (#656668) | 5.75:1 | pass | pass |
| Glass light: ink on white 60 % over ink (worst backdrop) | ink | white 60 % over ink (#a0a1a2) | 7.13:1 | pass | pass |
| Glass dark: white 85 % on ink 65 % over white | white 85 % | glass over white (#656668) | 4.69:1 | pass | pass |
| Glass dark: white 80 % on ink 65 % over white | white 80 % | glass over white (#656668) | 4.36:1 | fail | pass |
| Glass dark: white 70 % on ink 65 % over white | white 70 % | glass over white (#656668) | 3.77:1 | fail | pass |
