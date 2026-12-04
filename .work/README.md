# .work

Transient work state, one folder per feature in progress:

```
.work/<slug>/progress.md            plan, log, next step (from docs/features/_progress-template.md)
.work/<slug>/reviews/round-N.json   reviewer output, one file per round
```

Rules:
- Committed on the feature branch, so work can resume from any machine or session.
- Deleted by `/finish` before merge, after durable knowledge has been folded back
  into the spec, ADRs, `docs/domain.md`, `ARCHITECTURE.md` or `docs/conventions.md`.
- Nothing here is documentation. If it is worth keeping, it does not belong here.
- Merge with squash, so these files never reach the main branch history.
- CI fails if anything other than this README exists here at merge time.
