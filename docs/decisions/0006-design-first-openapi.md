---
number: 6
title: Design-first OpenAPI contract; paths and components split, one bundled artifact
status: accepted
supersedes: [5]
superseded_by:
features: [project-scaffold]
date: 2026-12-04
---

## Gate

- **Significance:** it decides where the HTTP contract is authored and how both
  layers consume it; reversing it means rewriting every contract file, the build,
  the client generation and the CI gate.
- **Real alternatives:** code-first generation (ADR-0005), a hybrid that diffs a
  split spec against the generated document, and one hand-written document.

## Context

The API is the contract between the backend and the Angular client (ADR-0005).
One generated JSON is the truth, but it is unreadable in review and cannot exist
before the controllers do. We want small, navigable contract files grouped by
domain area, with endpoints and models kept apart, and a frontend that can be
built against the contract first.

## Decision

We will author the OpenAPI 3.1 document by hand under `api/`, split into three
layers with one concern each, connected only by relative `$ref`s:

- **Root** (`api/openapi.yaml`) — info, servers, tags, security, and the
  registry: every path mapped to its path file, every component name mapped to
  its file. It is the only file that knows the whole API and the only place
  component names are chosen.
- **Paths** (`api/paths/<area>/*.yaml`) — endpoints only: one path item per
  file, holding operations, parameters and status codes. Request and response
  bodies `$ref` a schema; no models are defined here.
- **Components** (`api/components/{schemas,parameters,responses,...}/`) — models
  and reusable pieces only, one per file, in area folders (`common/` for shared
  ones). They do not reference paths.

File naming and the rules live in `docs/conventions.md`.

`@redocly/cli` lints the source and bundles it into `api/payloop.v1.yaml`, which
is committed and is the only artifact consumed by `ng-openapi-gen`. CI fails if
the committed bundle differs from the source. Tooling lives in `api/package.json`
and `api/redocly.yaml`.

Controllers implement the contract, not the other way round. An integration test
enumerates the ASP.NET Core endpoints and asserts path + method coverage in both
directions against the bundle. Schema-level conformance is not covered by that
test; the generated client and review cover it.

## Options considered

- **Code-first (ADR-0005):** no duplication, no bundler, but the contract is a
  build artifact, unreadable in review, and cannot precede the code.
- **Hybrid (bundle + structural diff against the generated document):** catches
  schema drift, but adds a second generator and noisy diffs for a small API.
- **One hand-written document:** navigable only by search; grows with every
  feature.
- **One file per domain area behind `_index.yaml` maps:** fewer files, but an
  area has several paths while a path-item file holds one, and `$ref` on the
  whole `paths` or `components.schemas` object is not valid OpenAPI.

## Consequences

- Frontend work can start from the contract before the backend exists.
- A change touches the contract source, the bundle and the controllers; the
  endpoint test catches missing or extra endpoints, not wrong field types.
- The contract moves out of `Payloop.Api` into a repo-level `api/`, because both
  sides own it. The "API contract" and "API client" rows of ADR-0002's tech-stack
  table are read through this ADR.
- A second npm root, `api/package.json`, holds the Redocly tooling.
- The root grows by one line per path and per component; in exchange it is a
  reviewable table of contents, and generated type names are set in one place.
- The scaffold must confirm that the bundle resolves file `$ref`s to the
  registered component names rather than inlining copies, so the generated client
  gets named types.

## Enforcement

CI: `redocly lint` (including a rule against inline object schemas in path
files), `redocly bundle`, and a diff check on `api/payloop.v1.yaml`; the
endpoint-coverage integration test; reviewer checklist (no endpoint or field
outside the contract, files follow the layout).

## Revisit when

Schema drift causes real defects, or a second consumer needs a different contract
surface.
