::demo agents

## Anatomy

::meta

Keep a 316 × 290 pt tile, 17 pt corners and 16 pt internal padding. The title and **View All** stay in place when the density changes. Keeping the same footprint prevents other widgets from jumping.

## One agent

Show the person, role, status and recent activity. Emphasize the latest activity. Provide Quick Reply near the identity and **Open Session** with a right chevron in the footer.

When the agent supplies a completion count, show it in the footer. Leave Open Session available when that data is missing.

## Several agents

Each row owns its identity, status, most useful detail and a right-chevron session button. Keep the chevron for every agent, including someone waiting for approval. The adjacent action changes from Quick Reply to a white hand on an orange disc for a pending permission.

| Agent | Context action | Session action |
|---|---|---|
| Robin | Quick Reply | Open Design with task count |
| Iris | Review pending permission | Open Writing with request folded |
| Maya | Quick Reply | Open Engineering without task data |

## Review

The orange hand opens a question. It never grants access. Check each repeated action by keyboard and listen for the correct agent name. Use the [session picker](#/components/sessions) when the person needs to choose among sessions.

The no-agent presentation, list overflow, pinned agents and editing options remain in [Product inventory](#/inventory/agents).
