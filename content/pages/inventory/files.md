## Scope of the working design

The [permission panel](#/components/approval) covers a specific agent requesting read access to one synthetic file. It does not specify account credentials, folder grants, multiple hosts or durable permissions.

## Access boundaries

| Surface | Recorded conditions |
|---|---|
| Connected host | Initial and edited selections, category details, temporary access and chosen application |
| Direct connection | Duration and widget management |
| Widget | Account data, a selected connection, temporary content and removal of all placements |
| Attachment | Sensitive file review |
| Web content | One-time access, access until quit and unavailable rules |

## Preview and receipt

File references include plain and shortened text, formatted text, PDF pages, a single picture, a larger sheet and unsupported content. Web content, external links and rendering failures need a separate privacy review.

Received files have transfer, staging, save and open states. Some files support Quick Look only. A temporary copy may no longer exist. Keep these cases distinct from the access decision itself.

## Open decisions

Confirm what details identify the origin and destination, when to ask again, what Cancel preserves and how to recover after a transfer fails. Use invented file names and sanitized sample text throughout.
