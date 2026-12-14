# Atop Design System

[Open the guide](https://itsgracefrancia.github.io/AtopDesignSystem/index.html) · [Components](https://itsgracefrancia.github.io/AtopDesignSystem/#/components) · [Widget inventory](https://itsgracefrancia.github.io/AtopDesignSystem/#/inventory/widgets) · [Settings menu](https://itsgracefrancia.github.io/AtopDesignSystem/#/inventory/settings)

Atop’s design reference for the macOS notch, dashboard and agent conversations. This repository holds the original documentation, tokens and interactive web examples. It is independent of the Atop application.

## Which designs belong here?

Use the selected working designs in **04 · Future Updates**. A selected change is **Ready for review**. Product sign-off and implementation happen separately. Keep unresolved product areas in **Current inventory** until a choice has been applied to the working design.

- [Review a task](https://itsgracefrancia.github.io/AtopDesignSystem/#/patterns) follows the 19 steps from the notch to a request and back.
- [Open a session](https://itsgracefrancia.github.io/AtopDesignSystem/#/patterns/open-session) covers one and multiple agents, a pending decision and missing task data in 12 steps.
- [Respond in chat](https://itsgracefrancia.github.io/AtopDesignSystem/#/patterns/permissions) lets you try a message, a decision, failure, retry and cancellation.
- [Review checklist](https://itsgracefrancia.github.io/AtopDesignSystem/#/get-started/checklist) records checks in your browser.

## Find the source

| To change… | Edit |
|---|---|
| Navigation, titles, search terms and page status | [Site index](content/site.json) |
| Component descriptions, variants and properties | [Component index](content/components.json) and [component pages](content/components) |
| Foundations, patterns, inventory and release notes | [Guide pages](content/pages) |
| Shared visual values | [Product tokens](content/tokens/product.json) |
| Ordered states | [Journeys](content/journeys.json) |
| Widget and Settings coverage | [Product inventory](content/inventory.json) |
| Review criteria | [Checklist](content/checklist.json) |
| Example rendering and interaction | [Specimens](assets/specimens.js) and [specimen styles](assets/specimens.css) |

## Preview and validate

There is no build step, package install or hosted dependency. Run the following in this repository with Node.js 20 or later and Python 3 available.

```sh
node scripts/check.mjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Open the local address printed by the server. Loading the HTML directly from disk prevents the browser from fetching the content files. The site uses relative assets and hash routes so deep links work under the GitHub Pages project path.

Use ⌘ K, Ctrl K or / for search. Use arrow keys and Return to visit a result, then Escape to dismiss a dialog. The guide follows system appearance unless Light or Dark is selected. Only appearance and checklist preferences use local storage. Drafts and simulated decisions remain in memory.

## Maintain the guide

1. Apply the selected choice in the working design. Document the friction, change, states and acceptance checks.
2. Update the shared source once. Edit the relevant Markdown, add or update its entry in the site index, and record the [decision](content/pages/updates.md).
3. Use the supported Markdown subset of headings, paragraphs, lists, tables, links, code spans and notes. Leave a blank line between blocks. A line such as `::demo approval` inserts a local specimen. See [content rendering](assets/content.js) for the available blocks.
4. Run the checks. Inspect the affected pages with a keyboard, missing data, both themes and a narrow viewport. Test the return path and failure states.
5. Review the public diff and merge the documentation change into `main`. GitHub Pages serves the root of that branch.

After Pages finishes deploying, run `node scripts/check-live.mjs` against the matching checkout. It compares the published pages and assets to their local bytes with and without compression. Both the project root and direct homepage must return the full document.

## Public content

Use synthetic examples only. Keep private design addresses, internal identifiers, source screenshots, personal details, credentials and service payloads out of files, commit messages and history. The examples make no requests to live agents or operating system services.

## Rights

© 2026 Atop. All rights reserved. This design system is proprietary. See [LICENSE](LICENSE) for its scope.
