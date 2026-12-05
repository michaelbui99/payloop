# Dependencies

Living list of approved dependencies and their licences. Agents may use anything
listed here without asking. Anything else: ask, state the reason, check the
licence, and add a row in the same change. A new library is **not** an ADR (see
`docs/decisions/README.md`) unless it replaces a foundational part or needs a
licence exception.

## Policy

- Allowed licences: MIT, Apache-2.0, BSD, PostgreSQL licence and similar
  permissive OSI licences. Anything else is a licence exception and needs an ADR.
- Prefer the standard library and the framework over a new package. Anything that
  handles money, dates or CSV must be well-maintained.
- List direct dependencies (runtime, test, build tooling), not transitive ones.
- **Checked** means the licence was confirmed from the project's own site or
  package metadata, with the date. "No" means it comes from general knowledge and
  must be confirmed by whoever first adds the package.

## Avoided

| Package                | Why                                                         |
| ---------------------- | ----------------------------------------------------------- |
| FluentAssertions 8+    | Paid licence for commercial use (verified 2026-12-04). Use xUnit's `Assert`. |
| Mediator libraries     | Design choice: Controller -> Service -> Repository, no mediator. |
| AutoMapper             | Design choice: explicit hand-written mapping.               |

## Approved

| Name                | Purpose                                   | Licence            | Checked        |
| ------------------- | ----------------------------------------- | ------------------ | -------------- |
| .NET 10, ASP.NET Core | Backend runtime and web framework       | MIT                | no             |
| EF Core             | Data access (no migrations)               | MIT                | no             |
| Npgsql (+ EF provider) | PostgreSQL driver                      | PostgreSQL licence | no             |
| DbUp (+ postgresql) | Schema migrations                         | MIT                | yes, 2026-12-04 |
| FluentValidation    | Request validation in services            | Apache-2.0         | yes, 2026-12-04 |
| CsvHelper           | CSV parsing behind our parser interface   | MS-PL / Apache-2.0 | no             |
| xUnit.net v3        | Backend test framework                    | Apache-2.0         | yes, 2026-12-04 |
| NSubstitute         | Test doubles                              | BSD-3-Clause       | no             |
| Testcontainers      | Real PostgreSQL in integration tests      | MIT                | no             |
| NetArchTest         | Architecture tests                        | MIT                | no             |
| YamlDotNet          | Parses the bundled contract in the endpoint-coverage test | MIT | yes, 2026-12-04 |
| Angular, Angular CLI | Frontend framework and tooling           | MIT                | no             |
| Angular Material    | UI components                             | MIT                | no             |
| ng-openapi-gen      | Generated API client from `api/payloop.v1.yaml` | MIT          | no             |
| @redocly/cli        | OpenAPI lint + bundle for `api/`          | MIT                | yes, 2026-12-04 |
| Vitest              | Frontend unit tests (Angular CLI default) | MIT                | no             |
| Playwright          | End-to-end tests                          | Apache-2.0         | no             |
| @fontsource/figtree | Self-hosted UI font (design system)   | MIT (font: OFL-1.1) | no            |
| @fontsource-variable/fraunces | Self-hosted heading font (design system) | MIT (font: OFL-1.1) | no |
| material-symbols    | Self-hosted Material Symbols Rounded icons | Apache-2.0    | no             |
| angular-eslint, Prettier | Frontend lint and format             | MIT                | no             |
| PostgreSQL 18       | Database                                  | PostgreSQL licence | no             |

Not decided yet: charting library (chosen in the `dashboard` spec).
