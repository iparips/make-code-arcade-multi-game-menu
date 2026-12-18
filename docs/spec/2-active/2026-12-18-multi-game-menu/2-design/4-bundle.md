---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Design: The Bundle

The repo's layout, its config file, the build pipeline, and what runs on the device. Signatures are in [5-interfaces.md](5-interfaces.md). Jumpy Platformer's own change is in [9-jumpy-platformer.md](9-jumpy-platformer.md).

## Repo Layout

```text
games.json                 # The config file: the games, in menu order
pxt.base.json              # Hand-kept pxt.json: name, menu files, fixed dependencies
pxt.json                   # Written by the bundling script; git-ignored
src/                       # The menu, Static TypeScript, runs on the device
games/minos/               # The Minos copy: main.ts, custom.ts, pxt.json, LICENSE
generated/                 # Written by the bundling script; git-ignored
tools/bundle/              # The bundling script, TypeScript on Node, with its tests
Makefile, package.json, README.md, THIRD-PARTY-NOTICES
```

## The Config File

```json
{
  "games": [
    { "id": "jumpyPlatformer", "title": "Jumpy Platformer", "source": { "kind": "github", "repo": "iparips/make-code-arcade-jumpy-platformer", "ref": "v1.1.0" } },
    { "id": "spaceDestroyer", "title": "Space Destroyer", "source": { "kind": "pxt-arcade-page", "page": "blocks-games/space-destroyer", "tag": "v4.2.2" } },
    { "id": "minos", "title": "Minos", "source": { "kind": "folder", "path": "games/minos" } }
  ]
}
```

- id is a camelCase identifier, unique in the file. It names the game's namespace, JumpyPlatformer, its asset and kind prefix, jumpyPlatformer_, and its high score key.
- ref is optional, per D5. Without it the script reads the default branch's head commit with git ls-remote and pins that commit, so pxt cannot pick a release tag in its place.
- A pxt-arcade page entry always names its tag, per D6.

## Build Pipeline

```mermaid
flowchart LR
    Config["games.json [Bundle]"] --> Script["BundleCommand [Bundle, new]"]
    Pages["Docs Pages At A Tag [microsoft/pxt-arcade]"] --> Script
    Folder["games/minos [Bundle, new]"] --> Script
    Script --> PxtJson["pxt.json [Bundle, new]"]
    PxtJson --> Install["pxt install [pxt CLI]"]
    Install --> Modules["pxt_modules [pxt CLI]"]
    Modules --> Script
    Script --> Generated["generated/ [Bundle, new]"]
    Generated --> Build["pxt build --hw samd51 [pxt CLI]"]
    Build --> Uf2["built/binary.uf2 [pxt CLI]"]
    Uf2 --> Flash["FlashSizeChecker [Bundle, new]"]
```

Arrows: data flow (direction data moves).

- The script writes pxt.json twice: first with the dependencies, so pxt install fetches the libraries the type checker reads, then with the generated files added.
- It wraps every game before writing anything, so a refusal leaves the last good build in place.
- make bundle runs the script, make build adds pxt build and the flash check, and make install copies the UF2 to the device as Jumpy Platformer's Makefile does.

## What pxt.json Lists

- Dependencies: pxt.base.json's own (device, hw---samd51, arcade-mini-menu at v0.1.0), each page's package fence, each folder game's pxt.json dependencies, and each GitHub game as `github:<repo>#<ref>`.
- Files, in this order: each game's assets.g.jres and assets.g.ts, each game's game.g.ts, generated/games.g.ts, then pxt.base.json's menu files with src/main.ts last.
- The project name stays "multi game menu". settings (Arcade library) wipes saved data when the program name changes, so a renamed project loses its high scores.

## What Runs On The Device

- Start-up: HighScoreSlots.keepLastGameScore (Bundle, new) copies the last game's high score out of Arcade's shared key.
- Menu: GameMenu.pickGame (Bundle, new) shows the menu in a pushed scene and waits on the main fiber for A, then pops the scene.
- Launch: GameLauncher.launch (Bundle, new) loads the picked game's high score into the shared key and adds "Quit to menu" through scene.systemMenu.addEntry (Arcade game library). It then calls the game's start() on the main fiber, where the page's top-level code ran.
- Quit to menu calls control.reset (Arcade core library), which restarts into the menu, per D3. No game, page or extension in the bundle binds controller.menu (Arcade controller library), so the menu button opens only the system menu.
- Saved settings live in a flash file system (settings.cpp:27), so they survive control.reset.

### High scores without touching a game

Arcade's game over saves only on a win, and only under "high-score" (pxt_modules/game/info.ts:293-300). The menu moves that one key in and out:

1. On launch: write "last-game" as the game's id. Copy "high-score:<id>" into "high-score", or remove "high-score" when the game has none.
2. On the next start-up: if "last-game" is set, copy "high-score" into "high-score:<id>", then remove both keys.

No game changes, so D4 holds for the GitHub game and the folder game alike. A game that never wins writes nothing, as it does alone.

## The Minos Copy

- games/minos holds main.ts, custom.ts and pxt.json, byte for byte from ../minos at commit 07228cb (version 1.2.0). test.ts stays behind.
- games/minos/LICENSE holds the MIT text and "Copyright 2019 Robo Technical Group LLC" from its README, since upstream has no LICENSE file. A README beside it links the upstream repo and commit.
- The script wraps it as a page, per D7: its .ts files in pxt.json order, its dependency pxt-arcade-info-screens#v1.0.8 merged into the bundle's.

## Credits

- README gains a Credits section: each game and extension, its copyright holder, and its source link at the pinned tag or commit.
- THIRD-PARTY-NOTICES holds the MIT text once per holder: Microsoft Corporation, Robo Technical Group LLC (Minos and pxt-arcade-info-screens), Richard Knoll (arcade-mini-menu).
- Both are kept by hand. A games.json change that adds a holder updates them in the same commit.

## Fitting In Flash

- The program sits between the 16 KB bootloader and the 32 KB settings store at the top of the 512 KB flash: settings.cpp:14 sets SETTINGS_SIZE, and line 27 places the store at 512 KB less that size. The image must end at or below 0x78000, the limit pxt's compiler computes too (pxtcompiler.js getFlashUsableEnd).
- FlashSizeChecker (Bundle, new) reads built/binary.uf2, skips blocks flagged not-main-flash, and takes the highest address written.
- Jumpy Platformer alone ends at 0x59600: 349,696 bytes from 0x4000. That leaves 125,440 bytes for the other six games' code and the menu.
- The check prints the bytes used and free on every build, and fails the build when over.
