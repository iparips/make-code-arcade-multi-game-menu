---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu: Discovery

The research done while this spec was an idea: what it is for, the hardware limits, and the routes explored.

## What

- Several MakeCode Arcade games on one Kitronik ARCADE Max, chosen from a menu at start-up, with no copying of a new .uf2 file between games.
- The output is one project, or one firmware image, that starts on a game picker and launches the chosen game.

## Audience

- Whoever plays on the ARCADE Max and switches between games.
- Asked for by the owner of the device, who writes the games in sibling repos such as jumpy-platformer and minos.

## Impact

- Switching games no longer needs a computer, a USB cable and a double-press of reset.
- Every game in the bundle shares one firmware image, so a large game can crowd out the others.

## Effort

- Combining games in one project with a menu: a few days. Each game moves into its own namespace or folder, loses its top-level startup code, and gains a start method the menu calls.
- A bootloader that swaps games for SAMD51: weeks, with a risk of bricking the device. Not worth it unless the one-project route runs out of memory.

## Implementation Details

### Hardware Limits

- The ARCADE Max runs a SAMD51J19A: 512 KB of flash and 192 KB of RAM.
- Each game built alone takes about 341 KB of flash: jumpy-platformer 349,696 bytes and minos 349,184 bytes, measured from each built/binary.uf2. The bootloader holds the first 16 KB, and the settings store, which keeps high scores, the last 32 KB.
- The two sizes sit within 512 bytes of each other, so most of each is probably the shared MakeCode runtime. Not yet confirmed against an empty project.
- A game runs only from main flash. Anything that stores several games must copy the chosen one there, or link them all into one image.

### Options Explored

| Option                              | How it works                                                                  | Works on ARCADE Max | Verdict          |
|-------------------------------------|-------------------------------------------------------------------------------|---------------------|------------------|
| One project, own menu               | Each game becomes a module of one project; a menu scene starts the chosen one | Yes                 | Recommended      |
| riknoll/arcade-mini-menu            | MakeCode extension that draws sprite-based menus: lists, grids, icons         | Yes                 | Use for the menu |
| riknoll/arcade-custom-menu          | Older menu extension                                                          | Yes                 | Deprecated       |
| GameSlots                           | Replacement bootloader that saves up to four games in external flash          | No                  | Rejected         |
| Bootloader menu over external flash | Forum proposal: bootloader copies a chosen game from SPI flash                | Not built           | Rejected         |
| Raspberry Pi Zero Arcade            | That build of Arcade has a built-in game launcher                             | No, other hardware  | Out of scope     |

### One Project, Own Menu

- Static TypeScript has no imports, so each game needs its own namespace or class prefix to avoid name clashes in the shared global scope.
- Each game's top-level startup code, such as event handler registration and the first level load, moves into a start method.
- Arcade handlers are global. A game must register its handlers only when it starts, and switching back to the menu needs game.reset or a scene push and pop per game.
- arcade-mini-menu draws the picker. It is added as a pxt.json dependency: "arcade-mini-menu": "github:riknoll/arcade-mini-menu".
- jumpy-platformer is already split into classes under src/, with src/main.ts as its only top-level code, so it is the easiest game to move in first.

### Games To Bundle

| Game             | Repo                                                            | Shape                                                                  | Source                                                                                                                                        | Licence                                      |
|------------------|-----------------------------------------------------------------|------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------|
| Jumpy Platformer | iparips/make-code-arcade-jumpy-platformer                       | One class per file under src/ in the local checkout only, not yet pushed | pxt-arcade [docs/blocks-games/jumpy-platformer.md](https://github.com/microsoft/pxt-arcade/blob/master/docs/blocks-games/jumpy-platformer.md) | MIT, Copyright (c) Microsoft Corporation     |
| Space Destroyer  | iparips/make-code-arcade-space-destroyer                        | main.ts, 45 lines                                                      | pxt-arcade [docs/blocks-games/space-destroyer.md](https://github.com/microsoft/pxt-arcade/blob/master/docs/blocks-games/space-destroyer.md)   | MIT, Copyright (c) Microsoft Corporation     |
| Bunny Hop        | iparips/make-code-arcade-bunny-hop                              | Empty repo: one "Initialize empty repo" commit, no code yet            | pxt-arcade [docs/blocks-games/bunny-hop.md](https://github.com/microsoft/pxt-arcade/blob/master/docs/blocks-games/bunny-hop.md)               | MIT, Copyright (c) Microsoft Corporation     |
| Ping!            | iparips/make-code-arcade-ping                                   | main.ts, 201 lines; two-player through controller.player2 (Arcade)              | pxt-arcade [docs/javascript-games/ping.md](https://github.com/microsoft/pxt-arcade/blob/master/docs/javascript-games/ping.md)                 | MIT, Copyright (c) Microsoft Corporation     |
| Delivery         | iparips/make-code-arcade-delivery                               | main.ts, 274 lines, with a tilemap                                     | pxt-arcade [docs/javascript-games/delivery.md](https://github.com/microsoft/pxt-arcade/blob/master/docs/javascript-games/delivery.md)         | MIT, Copyright (c) Microsoft Corporation     |
| Caterpillar      | iparips/make-code-arcade-caterpillar                            | main.ts, 230 lines, with a tilemap                                     | pxt-arcade [docs/javascript-games/caterpillar.md](https://github.com/microsoft/pxt-arcade/blob/master/docs/javascript-games/caterpillar.md)   | MIT, Copyright (c) Microsoft Corporation     |
| Minos            | robo-technical-group/minos, cloned at ../minos; to be copied in | main.ts and custom.ts, about 1,800 lines of top-level code and globals | [robo-technical-group/minos](https://github.com/robo-technical-group/minos)                                                                   | MIT, Copyright 2019 Robo Technical Group LLC |

- The six pxt-arcade games are examples from the MakeCode Arcade gallery. None has a repo of its own: each is one docs page in [microsoft/pxt-arcade](https://github.com/microsoft/pxt-arcade), its code in a blocks or typescript fence, and the editor's export builds a project from that page. microsoft/pxt-arcade is MIT licensed, per its LICENSE file.
- Bunny Hop's page also needs the animation extension, named in a package fence.
- Delivery's and Caterpillar's pages carry a jres fence: their tiles and a tilemap. Both name the tilemap level and a tile myTiles.tile1, as Jumpy Platformer does, so the bundle must rename them.
- None of the six iparips repos carries a licence file or credits Microsoft yet.
- Minos states its MIT licence in its README and main.ts header, and its repo has no LICENSE file.
- Minos depends on robo-technical-group/pxt-arcade-info-screens: MIT, Copyright (c) 2019 Robo Technical Group, LLC.
- The menu extension riknoll/arcade-mini-menu is MIT, Copyright (c) 2022 Richard Knoll.
- No game uses the menu button. Caterpillar, Delivery and Jumpy Platformer end on game.gameOver, and Minos on game.over (Arcade game library).

### Static TypeScript Rules Learned In jumpy-platformer

- pxt.json lists every source file, and a file missing from the list is not compiled. Top-level statements run in list order, so the startup file goes last.
- A class with a field initialiser needs an explicit constructor, or the build fails with error TS9209.
- Files share one global scope: no import or export.

### Building And Installing

- Setup per checkout: pxt target arcade, then pxt install.
- pxt build --hw samd51 writes built/binary.uf2 for the ARCADE Max. It compiles in the cloud by default.
- pxt build with no flag writes the browser build to built/debug/binary.js.
- make install, as in minos and jumpy-platformer, builds the UF2 and copies it to any mounted drive holding INFO_UF2.TXT. The device mounts that drive after a double-press of reset.

### Why GameSlots Was Rejected

- Built for the Kittenbot Meowbit (STM32F4) only. Its author said of Kitronik's SAMD51 devices: "doesn't support yet".
- Several users bricked their Meowbit boards, and the author has not posted since October 2024.
- Save data such as high scores is lost when switching games.

### Sources

- [arcade-mini-menu](https://github.com/riknoll/arcade-mini-menu)
- [arcade-custom-menu](https://github.com/riknoll/arcade-custom-menu)
- [GameSlots forum thread](https://forum.makecode.com/t/gameslots-save-multi-games-at-the-same-time/18664) and [repo](https://github.com/AqeeAqee/GameSlots)
- [MakeCode Games Launcher? Multiple games?](https://forum.makecode.com/t/makecode-games-launcher-multiple-games/12685)
- [Game Menu for adafruit pygamer](https://forum.makecode.com/t/game-menu-for-adarfruit-pygamer/3785)
- [Kitronik ARCADE Max datasheet](https://cdn.robotshop.com/media/K/Ktr/RB-Ktr-160/pdf/kitronik-arcade-max-for-makecode-arcade-datasheet.pdf)
