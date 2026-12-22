# Atop Design System

[Open the dictionary](https://itsgracefrancia.github.io/AtopDesignSystem/index.html) · [Foundations](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/foundations) · [Components](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/components) · [Widgets](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/widgets)

A component dictionary for Atop on macOS. Use the left sidebar to browse components, foundations, widgets and settings. On small screens, open the sidebar from the top left. Search with Command-K or Control-K. Choose Anatomy to identify the parts of an example or try it at actual size with **1×**.

Try the [live transcript](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/components/live-transcript), [file preview](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/components/file-preview), [widget editor](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/components/widget-editing) or [Setup window](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/components/setup-window). The [Calendar access example](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/components/calendar-access) shows how to keep going when a permission is off and recover in place.

Examples use fictional data. Playback, alarms, file operations, calls, configuration and permission changes are simulated. Copy buttons use the clipboard when selected. Reset restores the current example.

**Done for now** marks the current working design. It can change. **Reference** marks a contextual example. Neither label indicates approval or a shipping commitment.

## Maintaining the dictionary

Update the guide alongside the component. Keep one renderer for each live example, its catalog preview and anatomy. Use the same control styles in the guide wherever they apply.

- Edit the short definitions, optional data and state guidance in `content/`. Shared values in `content/tokens/product.json` become CSS properties at runtime.
- Reuse `assets/system.css` and the shared renderers in `assets/specimens.js` and `assets/patterns.js`. Conversation examples share `assets/chat-parts.js`, `assets/transcript.js` and `assets/workspace.js`. Keep platform settings controls in `assets/controls.js`. Add the matching three anatomy targets in `assets/parts.js`.
- Register interactive components in `assets/examples.js`. Match the state labels in `content/components.json` to the example. Share a widget’s renderer with its catalog tile in `assets/panes.js` and point its `entry` in `content/widgets.json` to the interactive definition.
- Keep the reading position marks and transient scrollbar together in `assets/transcript.js`. Check that scrolling never changes message width and short conversations have no marks.
- Set all text in Allo Variable with ROND 50. Use continuous corners on app-owned rounded rectangles. Use 34 pt regular and 28 pt compact standalone buttons. Keep labels in pills and icon-only actions in circles.
- Map actions to official Phosphor SVGs in `assets/icons.js`. Use the unmodified SVGs in `assets/phosphor.js` or local vector assets for the size-specific status marks. Use Regular for standard controls, Bold for compact navigation and status indicators, and Fill for solid states.
- The sidebar and catalog read the same component entries. Keep their IDs stable for existing URLs. Add new groups in `assets/navigation.js`.
- Check both themes, keyboard focus, narrow layouts and reduced motion. Keep sample content fictional and exclude private references from public changes.

Run `node scripts/check.mjs` with Node.js 22.14 or newer. Preview with `python3 -m http.server 8000 --bind 127.0.0.1` from this directory. After a Pages deployment, `node scripts/check-live.mjs` verifies published files and both homepage URLs.

## Attribution

Atop’s original materials are proprietary. See [LICENSE](LICENSE). The bundled [Allo Variable webfont](https://github.com/joshpuckett/allo) is distributed under the [SIL Open Font License](licenses/Allo-OFL.txt). The [Phosphor SVGs](https://github.com/phosphor-icons/core) are distributed under the [MIT License](licenses/Phosphor-MIT.txt). Zoom and Microsoft Teams names and marks belong to their respective owners. They identify the destination of a meeting action.
