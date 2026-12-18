---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu: Design

## Goal

One MakeCode Arcade project for the ARCADE Max that opens on a menu of the games games.json lists and starts the one picked. A bundling script fetches each game, wraps its start-up code into a start() function, renames what two games would share, and writes the project pxt builds.

## Table of Contents

1. [Goal](#goal)
2. [Behaviour Change](#behaviour-change)
3. [Behaviour Sequence](#behaviour-sequence)
4. [Topic Files](#topic-files)
5. [Spec Corrections](#spec-corrections)
6. [Out Of Scope](#out-of-scope)
7. [References](#references)

## Behaviour Change

| Concern             | Today                                                   | New                                                                   |
|---------------------|---------------------------------------------------------|-----------------------------------------------------------------------|
| Power-on            | The installed game's top-level code runs                | A menu lists the configured games, in config order                    |
| Switching games     | A computer, a cable, double reset and a new UF2         | Menu button, then Quit to menu, or the reset button                   |
| Game code source    | Each game's own project                                 | Pages at a pxt-arcade tag, a GitHub repo at a ref, a folder here      |
| High score          | One "high-score" key per image                          | One per game, moved in and out of "high-score" by the menu            |
| Building            | pxt build --hw samd51                                   | make install: bundling script, pxt build, flash check, copy           |
| A page that changes | Nothing, since nothing reads it                         | The build wraps it or stops, naming the line it cannot wrap           |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Device as ARCADE Max [Device]
    participant Main as main.ts [Bundle]
    participant Slots as HighScoreSlots [Bundle]
    participant Menu as GameMenu [Bundle]
    participant Launcher as GameLauncher [Bundle]
    participant SysMenu as scene.systemMenu [Arcade]
    participant Game as Caterpillar [Bundle generated]

    alt "Today"
        Device->>Game: run top-level code
        Note over Game: the one installed game starts at power-on
    else "New"
        rect rgba(46, 160, 67, 0.35)
            Device->>Main: run top-level code
            Main->>Slots: keepLastGameScore
            Note over Slots: last game's high-score copied to its own key
            Main->>Menu: pickGame
            Menu-->>Main: GameEntry
            Main->>Launcher: launch
            Launcher->>Slots: loadScoreFor
            Launcher->>SysMenu: addEntry
            Launcher->>Game: start
        end
        alt "Player picks Quit to menu"
            rect rgba(46, 160, 67, 0.35)
                SysMenu->>Device: control.reset
            end
        else "Game ends"
            Game->>Device: game.gameOver then control.reset
            Note over Game: a win saves high-score as the game would alone
        end
    end
```

Green: calls the change adds.

## Topic Files

- [3-page-wrapping.md](3-page-wrapping.md): the rewrite D6 needs, checked against all five pages at v4.2.2.
- [4-bundle.md](4-bundle.md): repo layout, games.json, the pipeline, the menu on the device, the Minos copy, credits and flash.
- [9-jumpy-platformer.md](9-jumpy-platformer.md): Jumpy Platformer's repo change and the replacement text for its docs.
- [5-interfaces.md](5-interfaces.md) and [6-wrap-interfaces.md](6-wrap-interfaces.md): every new signature.
- [7-decisions.md](7-decisions.md): D7, and the assumptions the design rests on.
- [unit-tests/1-index.md](unit-tests/1-index.md): the Vitest plan for the bundling script.
- [8-tasks.md](8-tasks.md): the build order.

## Spec Corrections

The requirements were wrong or silent about the code in three places, each fixed in the requirements files on 2026-12-18:

- Delivery's and Caterpillar's pages carry a jres fence besides their code. Both name a tilemap level and a tile myTiles.tile1, as Jumpy Platformer does, so the build renames assets.
- pxt build alone cannot build the bundle, since the pages are fetched and wrapped first. make install runs the bundling script before it.
- The settings store, which keeps high scores, takes the top 32 KB of flash. The bundle has 464 KB, not 496 KB.

The verified claims held: a dependency's test.ts is not compiled, game over saves "high-score" only on a win, scene.systemMenu.addEntry exists at systemmenu.ts:378, and each page has one blocks or typescript fence at v4.2.2.

## Out Of Scope

- Opening the bundle in the MakeCode web editor: its pxt.json and game code are generated and git-ignored.
- Checking the README credits against games.json by script.
- Two-player Ping!: the ARCADE Max has one set of controls, so the computer plays the second paddle.
- Restoring a game's state after Quit to menu.

## References

- Requirements: [../1-requirements/2-requirements.md](../1-requirements/2-requirements.md), decisions D1 to D6 under [../1-requirements/decisions/1-index.md](../1-requirements/decisions/1-index.md).
- microsoft/pxt-arcade at tag v4.2.2, commit 1a039b5: docs/blocks-games/space-destroyer.md, bunny-hop.md; docs/javascript-games/ping.md, delivery.md, caterpillar.md.
- ../jumpy-platformer/src/main.ts:1-32, the start-up code that moves; ../jumpy-platformer/test.ts:1; ../jumpy-platformer/pxt.json:9-38, its files list; docs/developer/architecture/1-overview.md:11, 26 and 63 and 3-runtime.md:3, 9, 12 and 16, the docs that go stale.
- ../minos/main.ts:227-420, its top-level statements; ../minos/pxt.json:6-15.
- Arcade game library, under pxt_modules/game: info.ts:293-300 info.saveHighScore; game.ts:387-447 game._gameOverImpl; systemmenu.ts:378 scene.systemMenu.addEntry; assetTemplates.ts:63-80 helpers._getFactoryInstance.
- Arcade settings library, under pxt_modules/settings: settings.ts:32-52 the scope wipe on a new program name; settings.cpp:14 and 27 the 32 KB store at the top of flash.
- pxt-core 13.3.3 built/pxtlib.js: 10295 pxt.gallery.parseExampleMarkdown, 21673 pxt.emitTilemapsFromJRes, 17235 Package.getFiles, 17391 Package.getJRes; built/pxtcompiler.js: 12395 nested function capture, 17034 getFlashUsableEnd; built/pxt.js:1369, the bundled TypeScript 2.6.1.
- riknoll/arcade-mini-menu v0.1.0, api.ts: createMenuFromArray at 131, onButtonPressed at 265.
