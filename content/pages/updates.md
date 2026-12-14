## Initial guide · 13 December 2026

**Guide v0.1** documents the first selected working designs from 04 · Future Updates. The component and interaction pages are **Ready for review**. The guide version is independent of the application’s release number.

## Decisions in this edition

| Change | Reason | Where it applies |
|---|---|---|
| Center the open sheet and use straight sides with outward top curves | Preserve the same horizontal anchor as the trigger changes | [Notch and preview](#/components/shell) |
| Join the menu bar with an internal 8 pt inset | Remove the visible break above preview content | [Shape and spacing](#/foundations/layout) |
| Isolate glass actions and remove duplicate upper-left shortcuts | Keep profile and commands recognizable | [Dashboard](#/components/dashboard) and [headers](#/components/glass) |
| Show reported completion counts and omit unknown totals | Preserve useful progress without guessing | [Task count](#/components/tasks) |
| Use activity for one agent and a compact roster for several | Keep every session reachable | [AI Agents](#/components/agents) |
| Place the chevron inside each session cell | Give the whole row one focus target | [Session picker](#/components/sessions) |
| Put the request at the end of the transcript | Keep the explanation and choices beside the message field | [Respond in chat](#/patterns/permissions) |
| Use neutral focus and an optional read-only model line | Show supplied context without suggesting a model picker | [Message field](#/components/composer) |

## Next review

The [coverage map](#/inventory) separates selected treatments from the rest of the product. Promote a new component only after its working design has been settled. Preserve examples for empty, failed, cancelled and recovered states when relevant.
