# Atop Design System

[Open the dictionary](https://itsgracefrancia.github.io/AtopDesignSystem/index.html) · [Components](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/components) · [Widgets](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/widgets) · [Foundations](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/foundations)

Atop’s design reference for macOS. Press **⌘K** or **Ctrl K** to find a control, a measurement, a Settings destination or an SF Symbol name.

- [AI Agents](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/widgets/ai-agents) starts with three agents and three sessions each. Try an agent’s chevron, search for a session, type a reply and go back.
- [Permission panel](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/components/approval) covers a decision, an unanswered question and recovery if delivery fails.
- [Settings window](https://itsgracefrancia.github.io/AtopDesignSystem/index.html#/components/settings) includes the sidebar and General pane. Other destinations are identified by name until their contents can be verified.

**Ready for review** identifies a choice applied to the working design in 04 · Future Updates. Approval and implementation remain separate. **Reference** identifies controls and states still under review. **In context** identifies supporting content visible alongside a working design.

## Native appearance

On Apple devices the guide requests the [system font](https://webkit.org/blog/3709/using-the-system-font-in-web-content/). Other platforms use their local system font. The **macOS** view shows complete, synthetic Atop interface mockups rendered with SF Pro and [SF Symbols](https://developer.apple.com/sf-symbols/). Live browser controls use original outline equivalents. Copy the native symbol names from the relevant entry for implementation. Keep Apple fonts and individual symbol assets out of the repository.

## Maintaining the dictionary

| Update | Source |
| --- | --- |
| Component rules, variants and related values | [Components](content/components.json) |
| Widget states and Settings destinations | [Widgets](content/widgets.json) and [Settings](content/settings.json) |
| Shared values and navigation | [Design values](content/tokens/product.json) and [Sections](content/site.json) |
| Session examples and product controls | [Sample data](assets/sessions.js), [Agent views](assets/specimens.js), [Controls](assets/controls.js) and [Panes](assets/panes.js) |
| Native names and diagram targets | [Symbols](assets/icons.js) and [Anatomy](assets/parts.js) |

Use synthetic content throughout. Only the guide appearance preference persists. Drafts, example selections and simulated decisions stay in memory. No example contacts an agent, changes system preferences or requests file access.

Run `node scripts/check.mjs` with Node.js 22.14 or newer. To preview the static site, run `python3 -m http.server 8000 --bind 127.0.0.1` from this directory. After a Pages deployment, `node scripts/check-live.mjs` verifies the published files and both homepage URLs.

Public reference. Original Atop materials are proprietary under the [repository notice](LICENSE).
