## Test the combinations

Turn the task count and model name on and off independently. A missing detail should never prevent typing a message or finding the return action.

::demo missing

## Data combinations

| Tasks | Model | Result |
|---|---|---|
| Reported | Reported | Task disclosure and read-only model line |
| Reported | Unavailable | Task disclosure with a shorter message field |
| Unavailable | Reported | No task disclosure, model line stays |
| Unavailable | Unavailable | Conversation and base message field |

## Preserve useful context

If an activity is known without a total, retain its description where it makes sense. Clear the count and the space it occupied. Never infer a percentage from time or a partial list.

Omit a missing model name along with its label. Do not offer a picker, a placeholder model or a disabled selector. Other reasons that could prevent sending, such as an unavailable connection, are separate states.

## Review criteria

- Keep the same conversation, draft and insertion point as metadata changes.
- Check 49 and 74 pt regular heights, and 41 and 64 pt compact heights.
- Confirm there is no extra screen reader stop for a missing name or disclosure.
- Keep the [permission question](#/components/approval) 10 pt above the input in each case.
