::demo glass

## Anatomy

::meta

A command gets its own glass boundary, focus target and accessible label. Icon-only buttons are circular. A short label and a related disclosure can share a capsule.

## Which elements get glass

| Element | Treatment |
|---|---|
| Back, More, Open in New Window | Separate circular buttons in the conversation header |
| Pin and Close | Separate compact buttons in the upper band |
| Edit and Settings | Separate dashboard buttons |
| Search | Independent button in the session picker |
| View All and its chevron | One labeled glass capsule |
| Title, subtitle and working status | Plain content |
| Chevron in a session cell | Part of the cell’s single target |

## States

Use 27 pt conversation actions with 8 pt between them. Match glyph weight across the row. Check hover, press, keyboard focus, selected Pin and unavailable actions. Preserve each visible boundary with Reduce Transparency.

## Review

The accessible name describes the command and, when necessary, the target. Tab through a header once. No row chevron creates a second stop. A disabled command cannot be activated. Check the [input focus treatment](#/components/composer) separately.
