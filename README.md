# pathfinder-app

A proof of concept (PoC) in **Autonomous Software Delivery**, using a Progressive Web App (PWA) for managing Pathfinder character sheets as its pilot product.

> **Status: bootstrap.** This repository contains documentation only. There is no application to install or run yet, and the technology stack has not been selected.

## Why this project exists

The project has two kinds of goals. The product gives the experiment something real to build; the experiment is the main reason the project exists.

### Functional objectives

The pilot product should let a player:

- Create, view, edit, and delete Pathfinder character sheets.
- Track the information that changes during play, such as hit points, conditions, and inventory.
- Use the app comfortably on both mobile and desktop, and install it as a PWA.
- Consult and update characters with limited or no connectivity.

These objectives are preliminary. The supported Pathfinder edition and the detailed requirements are still to be decided.

### Experimental objectives

The PoC should help answer these questions:

- How much of the delivery lifecycle (planning, implementation, testing, review, documentation, and release) can an AI agent carry out autonomously?
- Where is human intervention truly required, and why?
- Is the resulting work correct, maintainable, and easy to review?
- Can every change be traced from the request to the delivered result?
- Which guardrails let the agent work independently without losing human control?

## How work is delivered

1. A human sets the objective and constraints.
2. The AI agent works on a dedicated branch and reviews its own changes.
3. The agent opens a pull request that states what was done, what was verified, and what remains open.
4. A human reviews the pull request and decides whether to merge it. The agent does not merge to `main`.

## Documentation

- [Project charter](docs/project-charter.md): purpose, preliminary scope, roles, constraints, and success criteria.

## Contributing

This is a public repository. Never commit credentials, secrets, or personal information.

## Disclaimer

This is an unofficial project, not affiliated with or endorsed by Paizo Inc. Pathfinder is a trademark of Paizo Inc. No game content is included in this repository; licensing requirements must be reviewed before any is added.
