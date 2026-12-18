---
created: 2026-12-18
updated: 2026-12-18
---

# Build Prompt: Multi Game Menu

Starts the build session for this spec. Paste the block below into a fresh session, or start it with new-agent-tab.

```text
Build the spec in docs/spec/2-active/2026-12-18-multi-game-menu: one MakeCode Arcade project for the ARCADE Max that opens on a menu of five games, built by a bundling script from games.json.

Read up front: index.md, 2-design/2-design.md, 2-design/8-tasks.md, 2-design/7-decisions.md. Read the rest just before the task that needs it:
- 2-design/3-page-wrapping.md before task 1's spike and tasks 5 to 9
- 2-design/5-interfaces.md and 2-design/6-wrap-interfaces.md before each class
- 2-design/unit-tests/ before each class's tests
- 2-design/4-bundle.md before tasks 2, 12 and 13
- 2-design/9-jumpy-platformer.md before task 11
- 1-requirements/4-acceptance-criteria.md before task 15

This repo has no conventions yet beyond AGENTS.md. Jumpy Platformer's own docs, under ../jumpy-platformer/docs/developer, hold its conventions for task 12.

Verify before trusting, all read 2026-12-18:
- pxt.gallery.parseExampleMarkdown and pxt.emitTilemapsFromJRes load in Node from the pxt-core that `pxt target arcade` installs here. The design read them in pxt-core 13.3.3; check the installed version's signatures.
- riknoll/arcade-mini-menu v0.1.0: miniMenu.createMenuFromArray at api.ts:131 and miniMenu.onButtonPressed at api.ts:265.
- info.saveHighScore (Arcade game library) still writes only "high-score", at pxt_modules/game/info.ts:293 once installed.
- The v1.1.0 tag exists on iparips/make-code-arcade-jumpy-platformer before task 12.

End-to-end: task 1's spike on the device, each game loading its own level, and task 15's acceptance criteria by hand on the ARCADE Max. Report the flash figures make build prints.

Load the sdd skill and run its Build workflow.
```
