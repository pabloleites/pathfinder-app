# Experiment Log

This log records how the project is being built: what each run set out to do, what happened, what limited it, and where a human intervened. Intervention types are defined in the [project charter](project-charter.md#classifying-human-interventions).

Entries report only what was observed. Anything not measured is stated as such. Earlier entries are corrected with a dated note rather than silently rewritten.

## Run 1: Bootstrap validation

| Field | Value |
| --- | --- |
| Date | 2026-12-26 (UTC) |
| Objective | Validate the agent's operational capabilities without developing the application |
| Pull request | [#1](https://github.com/pabloleites/pathfinder-app/pull/1) |
| Status | Awaiting Product Owner approval |

### What happened

1. The agent inspected the repository. It was public and held one commit and a two-line README, with no pull requests, workflows, or branch protection.
2. It created `chore/bootstrap-validation`, wrote the README and project charter, reviewed its own changes, and opened a pull request to `main`.
3. The Product Owner judged the operational validation satisfactory, but requested changes to the documents before approving them.
4. The agent revised both documents and added this log in the same pull request.
5. The Product Owner accepted the agent's proposals with clarifications, and authorized the merge of commit `6e255dd` only if every deliverable was present and no changes were needed.
6. The agent found that `docs/adr/0001-branching-strategy.md` was missing. It did not merge. It added the ADR, applied the clarifications, and requested approval of the new commit.

### Limitations found

| Limitation | Consequence | Follow-up |
| --- | --- | --- |
| The agent acts on GitHub through the Product Owner's account | Human and agent actions cannot be told apart on GitHub, and the Product Owner cannot formally approve the agent's pull requests | Separate the identities before the first production deployment |
| `main` has no branch protection | Avoiding direct pushes and unapproved merges depends on the agent following instructions | Enforce protection during setup |
| There is no pipeline and there are no automated tests | The changes were checked only by the agent that wrote them | Implement the quality gates during setup |
| No independent agent reviewed the changes | The author's blind spots may have gone unnoticed | Introduce specialized review agents during setup |
| The work environment supplied its own default branch, `claude/*` | That name is outside the branching strategy; the branch was left unused | Use the agreed branch names in every task |
| The branching strategy was documented without an ADR | The agent described the use of ADRs but neither created one for this decision nor raised the omission; the Product Owner detected it | Added ADR 0001; check whether each significant decision needs an ADR before requesting approval |
| The agent's first charter draft proposed rules the Product Owner did not intend | It required human approval for technology choices and human execution of merges, and excluded real-time collaboration before it had been discussed | Corrected in this pull request; present assumptions as open questions |

### Human interventions

| Stage | Type | Intervention |
| --- | --- | --- |
| During the initial execution | None | The agent opened the pull request without human help |
| First review | Governance | Redefined autonomy, branching, release management, gates, and traceability |
| First review | Functional | Clarified access for players and the Dungeon Master, and what remains undefined |
| Second review | Governance | Limited autonomous rollback, set the deadline for separating identities, accepted the bootstrap exception, and identified the missing ADR |

No technical interventions were recorded. Elapsed time and human time were not measured.

### Lessons

- The agent can complete the branch, commit, and pull request cycle without help.
- Technical autonomy is limited less by the ability to perform operations than by the lack of enforced controls and separate identities.
- Tying approval to a specific commit, with explicit conditions, prevented an incomplete version from being merged.
- Governance should be agreed before the agent formalizes it, to avoid rework.
