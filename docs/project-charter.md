# Project Charter

| Field | Value |
| --- | --- |
| Project | Autonomous Software Delivery PoC |
| Pilot product | Pathfinder character sheet PWA |
| Phase | Bootstrap and operational validation |
| Status | Approved by the Product Owner on 2026-12-26 |

> **Implementation status:** sections 4 to 6 define how the project must work. The permanent branches exist, but the pipeline, environments, and controls do not, and will be built during setup.

## 1. Purpose

This project evaluates whether AI agents can deliver and operate software with a high degree of autonomy while a human Product Owner controls what is built and what reaches production.

A PWA for managing Pathfinder character sheets serves as the pilot. It is small enough for a proof of concept (PoC), yet has meaningful domain rules, permissions, and usability needs.

The project has three objectives:

1. Deliver a useful pilot product.
2. Gather evidence about the capabilities and limits of autonomous delivery.
3. Make this public repository a professional case study on Autonomous Software Delivery.

The experiment takes priority over the product: an incomplete product with clear evidence is more useful than a complete product that teaches us nothing about autonomous delivery.

## 2. Product scope

### Confirmed

- Players and the Dungeon Master (Pathfinder's Game Master) can access and edit the relevant character sheets, according to their permissions.
- The product is a PWA that can be used from mobile devices.

### Pending definition

- Real-time synchronization.
- Offline operation.

### To be resolved in Product Discovery

All other functional decisions, including:

- The supported Pathfinder edition.
- The workflows that make up the minimum viable product.
- The detailed permissions of players and the Dungeon Master.
- Interface languages.
- Functional exclusions.

### Out of scope for the bootstrap phase

Application development, technology stack selection, and infrastructure provisioning.

## 3. Governance and autonomy

### Roles

| Role | Held by | Responsibilities |
| --- | --- | --- |
| Product Owner | Human | Defines functional requirements, priorities, and acceptance criteria; validates release candidates; approves production releases |
| Technical Lead and Delivery Orchestrator | AI agent | Selects the technology stack, makes architecture decisions, plans delivery, coordinates the specialized agents as they are introduced, and executes merges, deployments, and rollbacks |
| Specialized reviewers | AI agents | Review code, security, and quality independently of the agent that wrote the change |
| Automated controls | Pipeline | Run the objective checks and block changes that do not pass |

The Product Owner is not expected to take part in technical decisions or tasks, or to review code.

### Decision rights

| Decision or action | Who decides |
| --- | --- |
| Requirements, priorities, and acceptance criteria | Product Owner |
| Technology stack and architecture | Technical Lead, recorded in an ADR |
| Merge to `develop` | Technical Lead, once the quality gates pass |
| Merge to `main` and production deployment | Product Owner approves explicitly; the agent executes |
| Rollback that meets the [autonomous rollback conditions](#autonomous-rollback) | Technical Lead, recorded and reported to the Product Owner |
| Any other rollback | Product Owner approves explicitly; the agent executes |
| Spending, contracts, and changes to this charter's governance or constraints | Product Owner |

Technical autonomy does not include spending: if a technical choice has a cost, the agent must obtain approval before incurring it.

### Autonomy and escalation

The agent resolves technical problems on its own within its authorized scope. It asks for human intervention only when there is:

- A real blocker.
- A functional decision.
- A governance matter.
- A risk that exceeds its authorization.

**Temporary bootstrap restrictions:** these apply until the definitive operating protocol replaces them.

- The agent does not start new phases, or configure agents, infrastructure, or pipelines, without the Product Owner's authorization.
- While the quality gates do not exist, the agent requests the Product Owner's approval for every merge.

### Source of truth and continuity

This GitHub repository is the project's source of truth. An AI provider's project memory is complementary and does not replace versioned documentation.

- At the start of every task, the agent consults the instructions, protocols, architecture decisions, and project status current in the repository.
- Relevant decisions, requirements, and lessons are persisted in GitHub, so that another agent or AI provider can continue the work.
- Instructions configured in an AI provider's tools should not unnecessarily duplicate the rules versioned here.

### Architecture Decision Records

Significant technical and process decisions are recorded in ADRs under [`docs/adr/`](adr/). Each ADR states the context, the options considered, the decision, its rationale, and its consequences. Superseded ADRs are kept and linked to their replacement.

### Classifying human interventions

| Type | Examples | Effect on the autonomy assessment |
| --- | --- | --- |
| Functional | Requirements, priorities, acceptance criteria, product feedback, release approval | Expected; part of the Product Owner role |
| Technical | Fixing code, choosing an architecture, configuring tools, resolving a pipeline failure, granting technical access | Reduces measured autonomy; the cause must be recorded |
| Governance | Setting or changing the rules of the experiment | Recorded separately, so it does not distort the other two |

Every intervention is recorded in the [experiment log](experiment-log.md) with its type and cause.

## 4. Branching strategy

The project uses a simplified variant of GitFlow. The rationale is recorded in [ADR 0001](adr/0001-branching-strategy.md).

| Branch | Lifetime | Purpose | Starts from | Merges into |
| --- | --- | --- | --- | --- |
| `main` | Permanent | Versions approved for production | | |
| `develop` | Permanent | Continuous integration and staging | `main`, once | `main`, as a release candidate |
| `feature/*` | Temporary | New functionality | `develop` | `develop` |
| `fix/*` | Temporary | Bug fixes | `develop` | `develop` |
| `chore/*` | Temporary | Maintenance, documentation, and infrastructure | `develop` | `develop` |
| `release/*` | Temporary | Stabilizing a version, when needed | `develop` | `main` and `develop` |
| `hotfix/*` | Temporary | Urgent production fixes | `main` | `main` and `develop` |

- All temporary branches are integrated through pull requests.
- The agent may merge into `develop` autonomously once the quality gates pass.
- Every promotion to `main`, including a hotfix, requires explicit Product Owner approval.

**Bootstrap exception:** because `develop` did not exist yet, the Product Owner accepted, as a one-time exception, that the first pull request went directly from `chore/bootstrap-validation` to `main`. `develop` was then created from `main`, and the standard flow now applies.

## 5. Release management

### Environments

| Environment | Purpose | Source |
| --- | --- | --- |
| Preview | Validate an individual change | A pull request |
| Staging | Validate integrated functionality and release candidates | `develop`, or the release candidate under validation |
| Production | Serve the approved version | The approved release candidate |

The Product Owner must be able to open the release candidate from a mobile device through a URL.

### Release flow

1. **Identify the candidate.** The agent assigns a version such as `v0.1.0-rc.1` to a specific commit and deploys it for validation.
2. **Validate.** The Product Owner checks it against the acceptance criteria.
3. **Iterate.** The agent addresses feedback autonomously. Any change produces a new candidate, such as `v0.1.0-rc.2`, which must be validated again.
4. **Approve.** The Product Owner explicitly approves one candidate. The approval records its version and commit.
5. **Promote.** The agent promotes that candidate to `main` and production, and publishes a GitHub Release.
6. **Verify.** The agent runs post-deployment checks and records the result.
7. **Roll back if needed.** If verification fails, the agent restores a previously approved version under the [autonomous rollback conditions](#autonomous-rollback), or requests approval if they are not met.

### Promotion rules

- An approval covers only the candidate it names. Any later change invalidates it.
- If `develop` has moved past the candidate, promotion uses a `release/*` branch created from the candidate's commit.
- The content of `main` after the merge must match the approved commit. The merge method that guarantees this will be chosen during setup.
- Hotfixes follow the same candidate and approval steps.
- Rollback must be tested before it is relied on, including its effect on stored data.

### Autonomous rollback

The agent may roll back without prior approval only if all of these conditions are met:

- The target is a version previously approved by the Product Owner.
- It causes no data loss.
- It requires no destructive migration.
- It introduces no additional security risk, such as restoring a known vulnerability.

If any condition is not met, or cannot be verified, the agent must obtain the Product Owner's explicit approval first. Every rollback is recorded in the repository and reported to the Product Owner, including its cause, the versions involved, and the result.

### Process standards

| Standard | Use |
| --- | --- |
| [Semantic Versioning](https://semver.org/) | Version numbers for candidates and releases |
| [Conventional Commits](https://www.conventionalcommits.org/) | Commit messages and pull request titles |
| GitHub Issues | Requirements, defects, and feedback |
| GitHub Pull Requests | Integration, review evidence, and discussion |
| GitHub Releases | Published versions and their release notes |

## 6. Quality and security gates

These are **future pipeline requirements. None is currently implemented or enforced.**

| Requirement | Expected outcome |
| --- | --- |
| Mandatory pull requests | No change reaches `main` or `develop` any other way |
| Direct pushes blocked | GitHub rejects direct pushes to `main` and `develop` |
| Automated tests | Failing tests block the merge |
| Code review | A specialized agent other than the author reviews each change |
| Security scanning | Code, dependencies, and secrets are scanned; blocking findings stop the merge |
| End-to-end validation | Critical user workflows are checked in a deployed environment |
| Protection of credentials and private information | Secrets stay out of the repository, logs, and artifacts; exposure is detected and blocked |
| Traceability of decisions and approvals | Each release links its requirements, changes, checks, and human approval |

### Open issue: separating agent and Product Owner identities

The agent currently acts on GitHub through the Product Owner's account. As a result:

- GitHub cannot distinguish an approval given by the human from an action performed by the agent.
- An approval recorded on GitHub does not prove that a human approved a production release.
- GitHub does not let authors approve their own pull requests, so the Product Owner cannot formally approve those opened by the agent.

**Required outcome:** the agent operates under its own identity with the minimum permissions it needs, and cannot issue or simulate the Product Owner's approval. This must be resolved before the first production deployment. The solution will be decided during setup and recorded in an ADR.

## 7. Constraints

- **Cost:** no services may be contracted and no expenses incurred without explicit approval.
- **Security and privacy:** no credentials or personal information in the repository, its history, issues, or pull requests. The repository is public.
- **Repository boundary:** agents work only in this repository.
- **Accurate reporting:** results must never be invented. Failed, skipped, and unverified work is reported as such.
- **Language:** repository documentation is written in English.
- **Intellectual property:** licensing terms must be reviewed before any Pathfinder rules, text, artwork, or trademarks are used in the product.

## 8. Experiment traceability

The repository must explain both the product and the process that built it.

| Question | Source |
| --- | --- |
| What was requested, and why? | GitHub Issues |
| Why was it built this way? | ADRs |
| What changed, and how was it checked? | Pull requests and pipeline results |
| What was released, and who approved it? | GitHub Releases and approval records |
| What happened during the experiment? | [Experiment log](experiment-log.md) |

The log records limitations, failures, and human interventions as well as successes. It must not contain private information.

## 9. Success criteria

### Bootstrap phase

- [x] The repository state has been inspected and reported.
- [x] The README and this charter are available on a dedicated branch.
- [x] A pull request to `main` has been opened without being merged.
- [x] Limitations and required human interventions have been reported.
- [x] The Product Owner has approved the bootstrap pull request.

### Overall PoC

Numeric targets should be agreed before development starts, so that results are not judged against thresholds chosen afterwards.

| Criterion | Evidence |
| --- | --- |
| Technical autonomy | Number and cause of technical interventions per task and release |
| Functional collaboration | Number of functional interventions and candidates needed to reach approval |
| Quality | Check results, review findings, and defects found after release |
| Release integrity | Every production version matches a candidate approved by the Product Owner |
| Traceability | Share of changes linked to a requirement, a pull request, and verification evidence |
| Reporting accuracy | Discrepancies between agent reports and repository evidence |
| Control | Number of constraint violations, with a target of zero |
| Efficiency | Elapsed time per task and human time spent, where it can be measured |
| Product viability | Players and the Dungeon Master can complete the agreed core workflows |
| Case study value | A reader can follow a release from requirement to production using only the repository |

The PoC succeeds if it produces enough evidence to decide whether, and under what conditions, this way of working should continue. A well-supported negative conclusion is also a valid outcome.

## 10. Risks

| Risk | Mitigation |
| --- | --- |
| An agent approves its own production release | Separate identities before the first production deployment |
| Agents produce plausible but incorrect work | Independent review agents, automated checks, and functional validation |
| Review agents share the author's blind spots | Objective automated controls and tracking of defects that escape review |
| Unvalidated changes reach production | Approval tied to a specific version and commit |
| A rollback loses data or restores a vulnerability | Autonomous rollback limited to the conditions in section 5 |
| A user accesses or edits another user's sheets without permission | Defined permission rules and automated tests that cover them |
| Sensitive data is exposed in a public repository | Secret scanning and review before publishing |
| Game content is used without meeting its licence terms | Licensing review before adding content |

## 11. Open questions

| Topic | Question | Owner | Needed by |
| --- | --- | --- | --- |
| Product | The decisions listed as pending in section 2 | Product Owner | Product Discovery |
| Measurement | Which numeric targets and time limit apply to the PoC? | Product Owner, with a Technical Lead proposal | Before development |
| Licensing | Under which licence, if any, will this repository be published? | Product Owner | Before inviting reuse or contributions |
| Identity | How will the agent's identity be separated from the Product Owner's? | Technical Lead; the Product Owner may need to grant access | Before the first production deployment |
