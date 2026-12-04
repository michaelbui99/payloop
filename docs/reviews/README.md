# Reviews

Reviewer output per feature and round:

```
docs/reviews/<slug>/round-1.json
docs/reviews/<slug>/round-2.json
```

Files must validate against `review.schema.json`. They are written by the
orchestrator (the reviewer itself is read-only) and are immutable once saved.
