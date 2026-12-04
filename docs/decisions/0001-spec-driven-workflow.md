---
number: 1
title: Spec-driven, per-feature workflow with a human approval gate
status: accepted
supersedes: []
superseded_by:
features: []
date: 2026-12-04
---

## Gate

- **Significance:** it shapes every feature and every agent prompt; changing it
  later means reworking the whole harness and the habits built on it.
- **Real alternatives:** ad-hoc prompting, or specs kept in an issue tracker.

## Context

Work is done with AI agents. Without a written, approved spec, agents drift in
scope and reviews have nothing objective to check against.

## Decision

We will keep one living spec per feature (`docs/features/<slug>.md`) that always
describes current behaviour. The flow is: spec (AI-assisted) -> human approval ->
implementation -> JSON review -> repeat until the reviewer approves (max 3 rounds,
then escalate) -> finish. Transient state (plan, log, next step, review rounds)
lives in `.work/<slug>/`, committed on the feature branch so work can resume, and
is deleted at finish after durable knowledge is folded back into the spec, ADRs
and docs. Details in `docs/workflow.md`.

## Options considered

- **Ad-hoc prompting:** fast, but unreviewable and prone to drift.
- **Specs only in an issue tracker:** not available to agents inside the repo.
- **Plan, log and changelog inside the spec:** rejected; it buries the current
  behaviour under delivery noise.

## Consequences

- Scope is frozen before code is written; the reviewer can check every requirement.
- Review output is machine-readable (`docs/review.schema.json`).
- No delivery noise accumulates in the repo; git history is the changelog.
- Even small features need a (short, light-tier) spec.
- Drift between spec and code is the main risk.

## Enforcement

Slash commands and agent prompts encode the flow. The reviewer checks spec drift
on every review. CI fails if `.work/` holds anything but its README at merge.

## Revisit when

The spec overhead regularly outweighs the value for small changes, or more people
start working in the repo and need a different approval model.
