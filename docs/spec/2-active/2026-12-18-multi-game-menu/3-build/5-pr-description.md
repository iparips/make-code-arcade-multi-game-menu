---
created: 2026-12-18
updated: 2026-12-18
---

# Multi game menu: five MakeCode Arcade games on one ARCADE Max

Spec: docs/spec/2-active/2026-12-18-multi-game-menu/index.md

## Motivation

The ARCADE Max holds one game at a time, and switching needs a computer, a cable and a fresh UF2. This bundles five games into one image that opens on a menu.

## Outline

- games.json lists the games in menu order: Jumpy Platformer from its GitHub repo at v1.1.0, and Space Destroyer, Bunny Hop, Ping! and Caterpillar from pxt-arcade docs pages at v4.2.2.
- A bundling script under tools/bundle fetches each page and moves its top-level code into a start() function. It prefixes the page's assets and sprite kinds so no two games clash, and refuses a page it cannot wrap, naming the line.
- On the device, a menu built on arcade-mini-menu starts the picked game. The system menu gains QUIT TO MENU, which resets back to the menu.
- Each game keeps its own high score: the menu moves Arcade's single high-score key in and out of a per-game slot, so no game changes.
- make build checks the image ends below the 32 KB settings store: 434,944 bytes used, 40,192 free.
- README credits each game and extension at its pinned version; THIRD-PARTY-NOTICES holds the MIT texts.

## Test plan

- make test: 68 Vitest tests over the bundling script, including all four pages wrapped and type-checked against the installed Arcade libraries.
- make build passes and prints the flash figures.
- The acceptance criteria in 1-requirements/4-acceptance-criteria.md, by hand on the ARCADE Max: not yet run.
