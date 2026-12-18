---
created: 2026-12-18
updated: 2026-12-18
---

# Design Prompt: Multi Game Menu

Starts the design session for this spec. Paste the block below into a fresh session, or start it with new-agent-tab.

```text
Design the spec in docs/spec/2-active/2026-12-18-multi-game-menu. This is design only: write no production code, and change nothing outside that spec folder, here or in the sibling game repos.

Read in this order: index.md, 1-requirements/2-requirements.md, 1-requirements/decisions/1-index.md and the three decision files it links, 1-requirements/4-acceptance-criteria.md, then 1-requirements/1-discovery.md. D1 to D6 are settled: design them, do not reopen them.

The change: one MakeCode Arcade project for the Kitronik ARCADE Max that opens on a menu of seven games and starts the one picked. A config file lists the games and their sources. A build step pulls each game in: five from microsoft/pxt-arcade docs pages at a release tag, Jumpy Platformer from the owner's GitHub repo, and Minos from a copy in this repo.

Load the sdd skill and run its Write Design workflow, which ends with the design review and the build handover. This repo has no code, tests or conventions yet, only AGENTS.md. Drop design-format.md's Logging section: the game runs on a device with no log output. The unit-test plan has no existing suite to plan against, so the design names the test runner for the build script.

Verify before trusting, all read 2026-12-18:
- pxt compiles a dependency's main.ts but not its test.ts. The requirements reviewer proved it with a scratch file: dependency.
- Arcade's game over saves the high score only on a win, under one "high-score" key: game.ts and info.ts in ../jumpy-platformer/pxt_modules/game.
- scene.systemMenu.addEntry (Arcade game library) exists, at libs/game/systemmenu.ts:378 in microsoft/pxt-common-packages.
- Each pxt-arcade page holds its game's code in one blocks or typescript fence, at tag v4.2.2.

The decision with teeth is D6: the build must rewrite each pxt-arcade page's code so that its top-level statements run only when the menu starts that game. Design the rewrite against all five pages, blocks and typescript alike: its parser, how it keeps declarations at namespace level, how it handles SpriteKind namespaces and globals that two games share, and what happens when a page will not wrap.

Secondary: copying Minos into this repo with its MIT credit; per-game high score keys; the credits files; checking that seven games fit in 496 KB of flash.

If the spec is wrong about the code, fix the spec and say so, rather than designing around it.
```
