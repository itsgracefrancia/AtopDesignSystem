::demo approval

## Anatomy

::meta

A request belongs at the end of the scrollable conversation, directly above the message field. The nearby messages explain why access is needed. The user can make a decision or ask a question without losing that context.

## Decision layout

Use a filled orange disc with a white hand. Name the agent, action and file in the question and the location and scope below it. Place equal-width **Approve** and **Deny** buttons side by side.

| Part | Reference |
|---|---|
| Panel | 500 pt wide, 16 pt corners |
| Content | 16 pt padding |
| Question | 17 pt semibold |
| Actions | 36 pt high, 8 pt gap |
| Space before the field | 10 pt, including when the model is missing |

## Outcomes

Approval and denial resolve only after confirmation. A message leaves the request pending. The hand folds the question, and Review reopens it. Enable **Fail next response** to inspect Retry and Cancel. Cancelling a failed attempt preserves the original request.

## Review

Check the message field remains reachable in each state. Announce the question, file and scope once. Keep focus predictable during a 140 ms feedback fade, with the fade removed for Reduce Motion.

For the complete state table see [Respond in chat](#/patterns/permissions).
