# pathfinder-app

A public case study in **Autonomous Software Delivery**: AI agents build and operate a real product while a human Product Owner decides what it should do and what reaches production.

The pilot product is a Progressive Web App (PWA) for managing Pathfinder character sheets.

> **Status: bootstrap.** This repository contains documentation only. There is no application to install or run, and the technology stack has not been selected. The delivery process described here is the target; its pipeline, environments, and controls have not been implemented yet.

## Objectives

### Functional objectives

- Let players and the Dungeon Master (Pathfinder's Game Master) access and edit the relevant character sheets, according to their permissions.
- Provide an app that works well on mobile devices and can be installed as a PWA.

Real-time synchronization and offline operation are still to be defined. All other functional decisions, including the supported Pathfinder edition, will be made during Product Discovery.

### Experimental objectives

- Measure how much of the delivery lifecycle AI agents can carry out autonomously, from technical design to production operation.
- Identify where human intervention is needed, separating functional interventions from technical ones.
- Test whether specialized review agents and automated controls can assure code quality and security.
- Keep every release traceable from requirement to human approval and deployment.
- Make this repository a professional case study that shows how the product was built, including failures and limitations.

## How work is delivered

1. The Product Owner defines requirements, priorities, and acceptance criteria.
2. The AI Technical Lead makes the technical decisions and records their rationale.
3. Work happens on short-lived branches and is integrated into `develop` through pull requests, autonomously, once the quality gates pass.
4. The Product Owner validates a specific release candidate from a mobile-accessible URL. Agents act on the feedback and produce a new candidate when needed.
5. After the Product Owner's explicit approval, the agent promotes exactly that version to `main` and production, then verifies the deployment.

The full process, including branching, releases, and gates, is defined in the [project charter](docs/project-charter.md).

## Following the experiment

| To understand | See |
| --- | --- |
| Purpose, scope, roles, and delivery process | [Project charter](docs/project-charter.md) |
| What happened in each run, including limitations and human interventions | [Experiment log](docs/experiment-log.md) |
| Why significant decisions were made | [Architecture Decision Records](docs/adr/) |
| Individual changes and their review | [Pull requests](https://github.com/pabloleites/pathfinder-app/pulls?q=is%3Apr) |

GitHub Issues and GitHub Releases will join this trail as the project produces them.

## Contributing

This is a public repository. Never commit credentials, secrets, or personal information.

## Disclaimer

This is an unofficial project, not affiliated with or endorsed by Paizo Inc. Pathfinder is a trademark of Paizo Inc. No game content is included in this repository; licensing requirements must be reviewed before any is added.
