---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu

## Motivation

The Kitronik ARCADE Max holds one MakeCode Arcade game at a time. To switch games, the player needs a computer, a USB cable, a double-press of reset and a fresh .uf2 file. The owner keeps several MakeCode Arcade gallery games in their own GitHub repos and wants to play any of them on the device without a computer.

## In Scope

- One firmware image for the ARCADE Max that holds several games and opens on a menu listing them.
- The player picks a game with the D-pad and A, and the chosen game starts.
- From any running game, the menu button's system menu offers "Quit to menu", which returns to the game menu, per D3 in [decisions/1-index.md](decisions/1-index.md). The reset button also returns to it.
- The first bundle holds seven games: Jumpy Platformer, Space Destroyer, Bunny Hop, Ping!, Delivery, Caterpillar and Minos, per D1.
- Minos is copied into this repo from the local checkout at ../minos, since its start-up code must move into a start method and its repo belongs to Robo Technical Group. The copy keeps its MIT licence and credits robo-technical-group/minos.
- The build pulls each game's code from its source at build time, per D2 and D6. Every source is one of three kinds:
  - a microsoft/pxt-arcade docs page at a release tag, for Space Destroyer, Bunny Hop, Ping!, Delivery and Caterpillar. The build moves the page's top-level code into a start function the menu calls, and takes its jres and package fences, renaming assets so no two games share one.
  - a GitHub repo, for Jumpy Platformer in the owner's own repo. That repo changes: its start-up code moves from src/main.ts into a start method, called from test.ts so it runs only when the repo is built alone, per D2.
  - a folder in this repo, for Minos.
- One config file in this repo lists the games a build includes, in menu order. Each entry names the game and its source. A pxt-arcade page entry names the release tag, such as v4.2.2. A GitHub repo entry may carry an optional tag or commit, such as #v1.0.0, and without one the build takes the default branch, per D5.
- A build includes exactly the games the config file lists. Removing an entry and rebuilding drops that game from the menu and the image.
- Each game behaves in the bundle as it does on its own: same controls, levels, scoring and game over.
- Each game saves its high score under a key of its own, per D4: a high score set in one game never shows in another. A game that saves none on its own saves none in the bundle.
- The bundle builds and installs with make install, as each game does on its own. Its make install runs the bundling script before pxt build --hw samd51, since the pages are fetched and wrapped at build time.
- The bundle fits in the ARCADE Max's flash: 512 KB, less the 16 KB bootloader at the bottom and the 32 KB settings store at the top, so 464 KB.
- The Jumpy Platformer repo carries a LICENSE file holding Microsoft's MIT text, and a README credit linking its pxt-arcade page.
- This repo credits every game and extension in the bundle, in a README section linking each source at its pinned version and a THIRD-PARTY-NOTICES file holding each MIT text.

## Prerequisites and Blockers

- Jumpy Platformer's split into classes, commits 091478a and a6685b9, sits only in the local checkout at ../jumpy-platformer: its master is 2 commits ahead of iparips/jumpy-platformer on GitHub, which still holds a single main.ts. The owner pushes them before the build pulls the repo.

## References

### Task

- [1-discovery.md](1-discovery.md): open first. Hardware limits, measured game sizes, the routes explored and why the one-project route won.
- ../jumpy-platformer/src/main.ts: open when moving Jumpy Platformer in. Its only top-level code, so its startup becomes one start method.
- ../minos/main.ts and ../minos/custom.ts: open when moving Minos in. About 1,800 lines of top-level code and 39 top-level globals in main.ts, not yet split into classes.
- [microsoft/pxt-arcade LICENSE](https://github.com/microsoft/pxt-arcade/blob/master/LICENSE): open when writing the credits. The MIT text and copyright line all six pxt-arcade games carry.
- Source pages of the six pxt-arcade games, under [docs/blocks-games](https://github.com/microsoft/pxt-arcade/tree/master/docs/blocks-games) and [docs/javascript-games](https://github.com/microsoft/pxt-arcade/tree/master/docs/javascript-games): open first when writing the wrapping script: each holds its game's code in one blocks or typescript fence, with jres and package fences beside it. The Games To Bundle table in [1-discovery.md](1-discovery.md) links each page.
- [arcade-mini-menu](https://github.com/riknoll/arcade-mini-menu): open when building the menu screen. The MakeCode extension that draws it.

Paths starting ../ are sibling folders of this repo under ~/Code/make-code-arcade.
