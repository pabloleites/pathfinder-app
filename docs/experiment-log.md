# Experiment Log

This log records how the project is being built: what each run set out to do, what happened, what limited it, and where a human intervened. Intervention types are defined in the [project charter](project-charter.md#classifying-human-interventions).

Entries report only what was observed. Anything not measured is stated as such. Earlier entries are corrected with a dated note rather than silently rewritten.

## Run 1: Bootstrap validation

| Field | Value |
| --- | --- |
| Date | 2026-12-26 (UTC) |
| Objective | Validate the agent's operational capabilities without developing the application |
| Pull request | [#1](https://github.com/pabloleites/pathfinder-app/pull/1) |
| Status | Completed: approved by the Product Owner and merged |

### What happened

1. The agent inspected the repository. It was public and held one commit and a two-line README, with no pull requests, workflows, or branch protection.
2. It created `chore/bootstrap-validation`, wrote the README and project charter, reviewed its own changes, and opened a pull request to `main`.
3. The Product Owner judged the operational validation satisfactory, but requested changes to the documents before approving them.
4. The agent revised both documents and added this log in the same pull request.
5. The Product Owner accepted the agent's proposals with clarifications, and authorized the merge of commit `6e255dd` only if every deliverable was present and no changes were needed.
6. The agent found that `docs/adr/0001-branching-strategy.md` was missing. It did not merge. It added the ADR, applied the clarifications, and requested approval of the new commit.
7. The Product Owner explicitly approved commit `e55cbf0`. The agent merged the pull request, created `develop` from `main`, and verified both branches.

### Results

| Check | Result |
| --- | --- |
| Approved commit | `e55cbf0` |
| Merge | [Pull request #1](https://github.com/pabloleites/pathfinder-app/pull/1) merged into `main` on 2026-12-26 at 14:36 UTC as merge commit `c5c32d0`, then closed |
| Release integrity | The content of `main` after the merge was identical to the approved commit |
| `develop` | Created from `main` at `c5c32d0`; no differences between the branches at creation |
| Feedback iterations | Two rounds of changes after the initial version, followed by approval |

The approval was given in the agent's working session, not on GitHub. GitHub shows the Product Owner's account as both the author and the merger of the pull request, although the agent performed both actions. This is the open identity issue described in the charter.

### Limitations found

| Limitation | Consequence | Follow-up |
| --- | --- | --- |
| The agent acts on GitHub through the Product Owner's account | Human and agent actions cannot be told apart on GitHub, and the Product Owner cannot formally approve the agent's pull requests | Separate the identities before the first production deployment |
| `main` has no branch protection | Avoiding direct pushes and unapproved merges depends on the agent following instructions | Enforce protection during setup |
| There is no pipeline and there are no automated tests | The changes were checked only by the agent that wrote them | Implement the quality gates during setup |
| No independent agent reviewed the changes | The author's blind spots may have gone unnoticed | Introduce specialized review agents during setup |
| The work environment supplied its own default branch, `claude/*` | That name is outside the branching strategy; the branch was left unused | Use the agreed branch names in every task |
| ADR 0001 was missing from the first revision | The agent's self-review did not detect the omission; the Product Owner did. See [Missing deliverable](#missing-deliverable) | Added ADR 0001; include a traceability matrix and a completeness check in the operating protocol |
| The agent's first charter draft proposed rules the Product Owner did not intend | It required human approval for technology choices and human execution of merges, and excluded real-time collaboration before it had been discussed | Corrected in this pull request; present assumptions as open questions |

### Missing deliverable

- **Requirement:** the Product Owner reports that ADR 0001 was explicitly requested in the "Expected deliverables" section of the prompt for refining the project charter.
- **Discrepancy:** the message the agent received contained no such section and did not name the file. It did require architecture decisions to be documented in ADRs. The cause of the difference has not been determined; the text may have been lost before it reached the agent.
- **Update, 2026-12-26:** the Product Owner confirmed that the original prompt, as prepared, included the "Expected deliverables" section and the file name. It cannot be confirmed that the message reached the agent complete, so the cause remains undetermined.
- **Detection:** the first review of the refined documents did not detect the omission, and the agent's report did not mention the ADR. The Product Owner noticed it.
- **Containment:** the conditional authorization led to the omission being confirmed and corrected before the merge.
- **Authorization limits:** the Product Owner confirmed that the agent respected them. It did not merge `6e255dd`, and requested approval of the new commit.

### Autonomous correction

While checking the revised documents, the agent's validation script failed because it did not handle links to a section of the same page. The agent identified the fault in the script rather than the documents, corrected it, and repeated the check successfully, without human help.

### Human interventions

| Stage | Type | Intervention |
| --- | --- | --- |
| During the initial execution | None | The agent opened the pull request without human help |
| First review | Governance | Redefined autonomy, branching, release management, gates, and traceability |
| First review | Functional | Clarified access for players and the Dungeon Master, and what remains undefined |
| Second review | Governance | Limited autonomous rollback, set the deadline for separating identities, accepted the bootstrap exception, and identified the missing ADR |
| Final review | Functional | Approved commit `e55cbf0` and authorized the merge |
| Final review | Governance | Provided findings for this log and set requirements for the operating protocol |

No technical interventions were recorded. Elapsed time and human time were not measured.

### Lessons

- The agent can complete the branch, commit, and pull request cycle without help.
- Technical autonomy is limited less by the ability to perform operations than by the lack of enforced controls and separate identities.
- Tying approval to a specific commit, with explicit conditions, prevented an incomplete version from being merged.
- Governance should be agreed before the agent formalizes it, to avoid rework.
- Self-review can confirm that the existing content is correct and still miss what is absent. Completeness needs its own check against the request.
- The agent should restate the deliverables it has understood before starting, so that differences from the original request surface early.

### Requirements for the future operating protocol

The Product Owner requires the protocol to include:

- A traceability matrix linking requirements, acceptance criteria, and deliverables.
- A systematic completeness check.
- Explicit identification of the requirements and deliverables received, before starting each task. Added on 2026-12-26, after the first two.

None has been implemented yet.

## Run 2: Bootstrap closure

| Field | Value |
| --- | --- |
| Date | 2026-12-26 (UTC) |
| Objective | Record the closing findings and the Product Owner's governance decisions. Documentation only |
| Starting point | [Pull request #2](https://github.com/pabloleites/pathfinder-app/pull/2), merged into `develop` at 14:42 UTC as `e28083e`, with content identical to its last commit, `0c79a94` |
| Status | Completed: approved by the Product Owner and merged as `869bf40` |

### Governance decisions

The Product Owner approved the configuration of the Claude project used to run the experiment, with additions to its instructions. The approval was given in the project chat, not on GitHub.

| Decision | Recorded in |
| --- | --- |
| The Technical Lead also acts as Delivery Orchestrator and coordinates the specialized agents to be introduced later | [Roles](project-charter.md#roles) |
| The repository is the source of truth; Claude's project memory is complementary | [Source of truth and continuity](project-charter.md#source-of-truth-and-continuity) |
| Every task starts by consulting the current state of the repository | [Source of truth and continuity](project-charter.md#source-of-truth-and-continuity) |
| Relevant decisions, requirements, and lessons are persisted in GitHub so that another agent or provider can continue | [Source of truth and continuity](project-charter.md#source-of-truth-and-continuity) |
| Project instructions do not unnecessarily duplicate the rules versioned in the repository | [Source of truth and continuity](project-charter.md#source-of-truth-and-continuity) |
| The agent resolves technical problems autonomously and escalates only in defined cases | [Autonomy and escalation](project-charter.md#autonomy-and-escalation) |
| The restriction on starting phases and configuring agents, infrastructure, or pipelines is temporary | [Autonomy and escalation](project-charter.md#autonomy-and-escalation) |
| Every merge needs the Product Owner's approval while the quality gates do not exist | [Autonomy and escalation](project-charter.md#autonomy-and-escalation) |
| The Claude project is named "Pathfinder Autonomous Delivery", includes only this repository, and has no scheduled tasks | This entry |
| No new development tasks start yet | This entry |

The project uses the Default environment, which runs in Anthropic's cloud and does not depend on the Product Owner's computer. Its network access is restricted, so some external services, such as hosting, may need to be allowed later.

### Limitation: temporary branches could not be deleted

- **Observed:** the bootstrap session reported that its attempt to delete `chore/bootstrap-validation` and `chore/record-bootstrap-results` was rejected with a 403 error. The cause has not been confirmed, and the attempt was not repeated in this run.
- **State:** when this entry was written, both branches still existed. Neither had commits missing from `develop`.
- **Consequence:** the Product Owner must delete them manually, which counts as a technical intervention.

### Human interventions

| Type | Intervention | Status |
| --- | --- | --- |
| Governance | Approved the project configuration and made the decisions above | Done |
| Governance | Added a requirement for the [future operating protocol](#requirements-for-the-future-operating-protocol) and clarified the [missing deliverable](#missing-deliverable) finding | Done |
| Governance | Authorized this documentation-only closing pull request, without authorizing its merge or a new phase | Done |
| Technical | Delete the two temporary branches, because the agent's attempt was rejected | Pending |

Elapsed time and human time were not measured.

## Run 3: MVP delivery

| Field | Value |
| --- | --- |
| Date | Started 2026-12-26 (UTC) |
| Objective | A first functional version in staging, usable from the Product Owner's phone |
| Status | In progress |

### Human interventions

| Type | Intervention | Status |
| --- | --- | --- |
| Governance | Closed the bootstrap and replaced its restrictions with the [current operating model](project-charter.md#autonomy-and-escalation): too much effort had gone into documents and approvals without producing software | Done |
| Technical | Create the free Firebase staging project and store its deployment key, because the agent has no Google Cloud account | Requested |

### Limitations found

- The agent's GitHub access cannot read or change branch protection, environments, or Actions settings, so those controls need another route.
- The work environment requires `claude/*` branch names, so this run does not follow the agreed branch prefixes.
- Google's sign-in window cannot be tested against the emulators; tests use emulator credentials, and the real flow must be checked in staging.
