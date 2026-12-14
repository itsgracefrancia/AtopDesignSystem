## Try a decision

Use the hand to fold a pending question. Reopen it from the folded row. Write a synthetic reply, approve or deny. Turn on **Fail next response** to inspect recovery. Reset restores the starting example.

::demo approval

## Outcomes and recovery

| Event | What appears | What remains true |
|---|---|---|
| Fold | One pending request | The question can be reopened |
| Chat | New message and a pending row | The message has granted no access |
| Approve or Deny | Response queued | The attempt awaits confirmation |
| Approval confirmed | Read access approved | The agent can continue within scope |
| Denial confirmed | Read access denied | The conversation remains available |
| Delivery failed | Error, Retry and Cancel | The decision is unresolved |
| Retry | Another delivery attempt | The file, agent and choice stay the same |
| Cancel after failure | Original question | The failed attempt is abandoned |
| Back without deciding | Original list or dashboard | The request remains pending |

## Keyboard and announcement

Keep all actions independently reachable. Return in the reply field sends a message. Escape cancels the example draft. Neither gesture approves the file request. Announce the agent, action, resource and scope once before the choices.

## Layout under pressure

Let earlier messages scroll while the decision remains at the end of the transcript. Keep 10 pt before the composer. Fold and reopen without losing context. When a model line appears, allow the transcript to absorb the change in height.

The [permission component](#/components/approval) contains dimensions, and [Motion](#/foundations/motion) describes the feedback fade.
