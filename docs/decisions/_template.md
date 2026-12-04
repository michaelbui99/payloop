---
number: NNNN
title: <the decision in a short phrase>
status: proposed       # proposed | accepted | rejected | deprecated | superseded
supersedes: []         # ADR numbers this replaces
superseded_by:         # ADR number, set when this is replaced
features: []           # feature slugs that triggered or rely on this
date: YYYY-MM-DD
---

<!--
ADRs are a tight gate: read the gate in docs/decisions/README.md first. Most
decisions do not need one. One decision per ADR, one page at most. Once accepted
the body is immutable; only status and links change.
-->

## Gate

Both must be answerable concretely, or this is not an ADR.

- **Significance:** why this is hard to reverse or binds more than one feature.
- **Real alternatives:** the credible options, and why the choice is not obvious.

## Context

The forces and constraints, and why a decision is needed now.

## Decision

"We will ..." in active voice.

## Options considered

- **<Option A>:** pros, cons, why not chosen.
- **<Option B>:** pros, cons, why not chosen.

## Consequences

What gets easier, what gets harder, and the follow-up work.

## Enforcement

How the decision is kept: architecture test, CI check, lint rule, reviewer
checklist item, or "convention only".

## Revisit when

Concrete triggers that should reopen the decision.
