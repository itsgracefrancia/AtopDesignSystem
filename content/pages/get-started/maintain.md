## Source of decisions

The selected working designs on **04 · Future Updates** guide this system. Apply a choice there before documenting it as a reusable pattern. Keep a single treatment for each case and preserve its meaningful states, including failure and recovery.

A current product reference can help identify gaps. Keep unresolved items in [Product inventory](#/inventory) until the design has been settled.

## Edit a page

Open **Page source** on any page to locate its Markdown file. The repository contains the whole site. Use a branch to review the content, examples and behavior together.

| Change | Source |
|---|---|
| Page title, status, order or search terms | `content/site.json` |
| Component states and properties | `content/components.json` |
| Component guidance | `content/components/` |
| Other topics | `content/pages/` |
| Product values | `content/tokens/product.json` |
| Settings, widget inventory and open states | `content/inventory.json` |
| Ordered walkthroughs | `content/journeys.json` |
| Review checks | `content/checklist.json` |
| Reusable interactive specimens | `assets/specimens.js` and `assets/specimens.css` |

## Add a decision

1. Describe the friction, selected change and expected benefit. Include the affected surfaces and what a user can do next.
2. Update the shared component or token once. Check every state that depends on it.
3. Add a dated [decision log](#/updates) entry. Use **Ready for review** for the selected change and leave unresolved areas in the inventory.
4. Run `node scripts/check.mjs` and inspect the affected views at desktop and narrow widths. Try both themes, keyboard interaction, reduced motion and missing data.
5. Review the complete public diff, including links, media and commit identity. Publish only synthetic examples and original documentation.

## Publication boundary

This repository is public. Keep private references, design file addresses, source screenshots, credentials, personal workspaces, real messages and service payloads out of every commit. The site has no connection to live agents.

The guide is an independent design resource. Updating it does not change the macOS product.
