---
description: Review the implementation of a feature once (JSON output)
agent: reviewer
subagent: true
---
Review the implementation of feature `$ARGUMENTS`.

Spec: `docs/features/$ARGUMENTS.md`. Progress and previous rounds (if any) are in
`.work/$ARGUMENTS/`; determine the round number from the highest existing
`.work/$ARGUMENTS/reviews/round-N.json` + 1. Return only the JSON object
described in your instructions.
