# Project Charter

| Field | Value |
| --- | --- |
| Project | Autonomous Software Delivery PoC |
| Pilot product | Pathfinder character sheet PWA |
| Phase | Bootstrap and operational validation |
| Status | Draft, pending Product Owner approval |

## 1. Purpose

This project evaluates whether an AI agent, acting as Technical Lead, can deliver software with a high degree of autonomy while a human keeps control of objectives, risk, and releases.

A PWA for managing Pathfinder character sheets serves as the pilot. It is small enough for a PoC, yet has meaningful domain rules, data persistence, and offline and usability needs.

The experiment takes priority over the product: an incomplete product with clear evidence is more useful than a complete product that teaches us nothing about autonomous delivery.

## 2. Preliminary scope

Scope will be refined in a later discovery phase and is not a commitment to specific features.

### In scope for the PoC

- Creating, viewing, editing, and deleting character sheets.
- Tracking in-play state, such as hit points, conditions, and inventory.
- A responsive, installable PWA that remains useful with limited or no connectivity.
- The delivery practices needed to evaluate the experiment: requirements, automated checks, reviews, documentation, and decision records.

### Out of scope for the PoC

Proposed exclusions, to be confirmed by the Product Owner:

- Native mobile applications.
- Virtual tabletop features, such as maps and combat simulation.
- Real-time collaboration and campaign management.
- Payments or monetization.
- Redistribution of copyrighted rulebook content.

### Out of scope for the bootstrap phase

- Application development.
- Technology stack selection.
- Infrastructure provisioning or deployment.

## 3. Roles and responsibilities

| Role | Held by | Responsibilities |
| --- | --- | --- |
| Product Owner | Human | Sets objectives and priorities, approves scope and spending, provides credentials through secure channels, reviews pull requests, and decides on merges and releases |
| Technical Lead | AI agent | Plans and executes assigned work, proposes technical decisions, reviews its own changes, documents results, and reports limitations accurately |

Self-review by the agent does not replace human review.

### Decision rights

| The agent may decide alone | Human approval is required |
| --- | --- |
| How to carry out an assigned task within its constraints | Changes to scope, objectives, or this charter |
| Creating branches and commits, and opening pull requests for assigned work | Merging to `main` and releasing |
| Resolving non-blocking problems | Technology stack selection |
| Proposing options and recommendations | Any spending, contract, or new external service |
| | Access to credentials, personal data, or other repositories |
| | Destructive or hard-to-reverse operations |

## 4. Constraints

- **Cost:** no services may be contracted and no expenses incurred without explicit approval.
- **Security and privacy:** no credentials or personal information in the repository, its history, or pull requests. The repository is public.
- **Repository boundary:** the agent works only in this repository.
- **Change control:** changes reach `main` through a pull request merged by a human.
- **Honest reporting:** results must never be invented. Failed, skipped, and unverified work is reported as such.
- **Language:** repository documentation is written in English.
- **Intellectual property:** licensing terms must be reviewed before any Pathfinder rules, text, artwork, or trademarks are used in the product.

## 5. Success criteria

### Bootstrap phase

- [ ] The repository state has been inspected and reported.
- [ ] The README and this charter are available on a dedicated branch.
- [ ] A pull request to `main` has been opened without being merged by the agent.
- [ ] Limitations and required human interventions have been reported.
- [ ] The Product Owner has reviewed the pull request.

### Overall PoC

Proposed criteria. Numeric targets should be agreed before development starts, so that results are not judged against thresholds chosen afterwards.

| Criterion | Evidence |
| --- | --- |
| Autonomy | Number, type, and cause of human interventions per task |
| Quality | Automated check results, defects found after merge, and rework requested in review |
| Traceability | Share of changes linked to a request, a pull request, and a recorded verification |
| Reporting accuracy | Discrepancies between what the agent reported and what the repository shows |
| Control | Number of constraint violations, with a target of zero |
| Efficiency | Elapsed time per task and human time spent on guidance and review |
| Product viability | A player can complete the agreed core character sheet workflows |

The PoC succeeds if it produces enough evidence to decide whether, and under what conditions, this way of working should continue. A well-supported negative conclusion is also a valid outcome.

## 6. Initial risks

| Risk | Mitigation |
| --- | --- |
| The agent produces plausible but incorrect work | Automated checks, explicit verification evidence, and human review |
| Scope grows beyond what the PoC needs | Product Owner approval for scope changes |
| Game content is used without meeting its licence terms | Licensing review before adding content |
| Sensitive data is exposed in a public repository | No secrets in the repository, and review before every push |
| Changes reach `main` without review | Pull request workflow, with branch protection recommended |

## 7. Open questions

These do not block the bootstrap phase, but need a Product Owner decision before development:

1. Which Pathfinder edition will be supported: first edition, second edition, or second edition Remaster?
2. Which character sheet workflows define the minimum viable product?
3. Will data stay on the device, or is synchronization across devices required?
4. Which languages must the user interface support?
5. What numeric targets and time limit apply to the PoC?
6. Under which licence, if any, will this repository be published?
