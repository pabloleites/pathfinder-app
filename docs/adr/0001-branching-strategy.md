# ADR 0001: Branching strategy

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | 2026-12-26 |
| Decided by | Product Owner |
| Documented by | Technical Lead (AI agent) |

## Context

AI agents will integrate work autonomously, while production releases require the Product Owner's explicit approval. The branching strategy must therefore:

- Separate work that agents may integrate on their own from versions approved for production.
- Give the Product Owner a stable, identifiable version to validate.
- Allow urgent production fixes without releasing unfinished work.
- Leave a public record of how each change was integrated.

## Options considered

The Product Owner chose the strategy directly. The Technical Lead added this comparison when documenting the decision, to make its trade-offs explicit.

| Option | Advantages | Disadvantages |
| --- | --- | --- |
| Trunk-based development or GitHub Flow, with `main` as the only permanent branch | Fewer branches and merges; fast integration | Integrated and approved work share a branch, so the approval boundary must be enforced by other means, such as tags or deployment controls |
| Full GitFlow | Explicit stages for integration, stabilization, and production | A release branch for every version adds overhead that a small PoC does not need |
| **Simplified GitFlow** | Clear boundary between integration and production; release branches only when needed | Two permanent branches must be kept aligned |

## Decision

Adopt a simplified variant of GitFlow.

- `main` is permanent and represents the versions approved for production.
- `develop` is permanent and is used for continuous integration and staging.
- `feature/*`, `fix/*`, and `chore/*` are temporary. They start from `develop` and return to it.
- `release/*` is temporary and used only when a version needs stabilization or `develop` has moved past the candidate. It merges into `main` and `develop`.
- `hotfix/*` is temporary and used for urgent production fixes. It starts from `main` and merges into `main` and `develop`.

Temporary branches are integrated through pull requests. Agents may merge into `develop` autonomously once the quality gates pass. Every promotion to `main` requires the Product Owner's explicit approval of a specific version and commit.

The [project charter](../project-charter.md#4-branching-strategy) contains the operating rules.

### Bootstrap exception

The Product Owner accepted, as a one-time exception, that the first pull request merges directly from `chore/bootstrap-validation` into `main`, because `develop` does not exist yet. `develop` is then created from `main`. This exception must not be reused.

## Consequences

### Positive

- The branch structure reflects the approval boundary: agents integrate in `develop`, and the Product Owner controls entry to `main`.
- Work can continue in `develop` while a candidate is being validated.

### Negative

- Changes made in `release/*` and `hotfix/*` must also be merged into `develop`, or fixes may be lost.
- More merges are needed than with a single permanent branch.

### Pending

- Branch protection and quality gates are not configured. Until they are, compliance depends on agents following the rules.
- The merge method for promotions to `main` must be chosen during setup so that the released content matches the approved commit.

## Review

Reconsider this decision if keeping both permanent branches aligned causes recurring conflicts or lost fixes, or if the overhead outweighs the benefit of the approval boundary. Any replacement must be recorded in a new ADR.
