# Atop Design System

[Open the dictionary](https://itsgracefrancia.github.io/AtopDesignSystem/index.html) · [Foundations](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/foundations) · [Components](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/components) · [Widgets](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/widgets)

An interactive reference for Atop on macOS. Search with Command K, try a live component, or open Anatomy to identify its parts. Settings examples use local sample values. The examples use fictional conversations and have no access to accounts, files or devices.

**Done for now** marks the current working design. It can change. **Reference** marks a contextual example. Neither label indicates approval or a shipping commitment.

## Maintaining the dictionary

Update the guide alongside the component. Keep one renderer for each live example, its catalog preview and anatomy. Use the same control styles in the guide wherever they apply.

- Edit the short definitions, optional data and state guidance in `content/`. Shared values in `content/tokens/product.json` become CSS properties at runtime.
- Reuse `assets/system.css` and the shared renderers in `assets/specimens.js` and `assets/patterns.js`. Keep platform settings controls in `assets/controls.js`. Add the matching three anatomy targets in `assets/parts.js`.
- Set all text in Allo Variable with ROND 50. Use continuous corners on app-owned rounded rectangles. Keep standalone buttons pill-shaped and icon-only buttons circular.
- Map actions to official Phosphor SVGs in `assets/icons.js`. Store unmodified SVG interiors at the original 256-unit viewBox in `assets/phosphor.js`. Use Regular for standard controls, Bold for compact navigation and status indicators, and Fill for solid states.
- Check both themes, keyboard focus, narrow layouts and reduced motion. Keep sample content fictional and exclude private references from public changes.

Run `node scripts/check.mjs` with Node.js 22.14 or newer. Preview with `python3 -m http.server 8000 --bind 127.0.0.1` from this directory. After a Pages deployment, `node scripts/check-live.mjs` verifies published files and both homepage URLs.

## Attribution

Atop’s original materials are proprietary. See [LICENSE](LICENSE). The bundled [Allo Variable webfont](https://github.com/joshpuckett/allo) is distributed under the [SIL Open Font License](licenses/Allo-OFL.txt). The [Phosphor SVGs](https://github.com/phosphor-icons/core) are distributed under the [MIT License](licenses/Phosphor-MIT.txt).
