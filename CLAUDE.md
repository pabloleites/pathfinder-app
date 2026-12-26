# Working on this repository

PWA for Pathfinder character sheets, built autonomously by AI agents. Read `docs/project-charter.md` (operating model) and `docs/adr/` before significant changes. README lists the commands.

- Progress is working software. Keep solutions simple and proportional; do not open documentation-only or administrative pull requests. Record decisions, requirements, and limitations in the change they belong to.
- Work on a temporary branch from `develop` and merge by pull request once CI is green and the `code-reviewer` and `security-reviewer` agents have no blocking findings. No permission is needed for this or for staging.
- Never merge to `main` or deploy to production without the Product Owner's explicit approval of a specific version.
- Ask the Product Owner only in the cases listed under "Autonomy and escalation" in the charter.
- The repository is public: no credentials, personal data, or Paizo text or artwork.
- `firestore.rules` is the only security boundary. Any change to stored data needs matching rules and tests in `tests/rules`.
- Interface texts go in `src/strings.ts`, in Spanish. Code and documentation are in English.
- Report only what was verified.
