---
created: 2026-12-18
updated: 2026-12-18
---

# Cut Down ROLLER To Ten Levels

Classification - Triage

## Status

| Stage        | Status      |
| ------------ | ----------- |
| Discovery    | Done        |
| Requirements | Not started |
| Design       | Not started |
| Build        | Not started |

## What

- A fork of ROLLER, the community game by AbstractDesigner, cut to 10 of its 40 levels so it fits on the Kitronik ARCADE Max as a standalone game.
- The output is a build flashed on its own, beside the multi game menu build, not a game inside the menu.

## Audience

- The owner, who likes ROLLER and wants it on the ARCADE Max.

## Impact

- ROLLER becomes playable on the device. The original does not fit: it is 158,356 bytes over the SAMD51 limit.
- Players swap builds over USB to move between ROLLER and the menu. High scores survive only if both builds keep the same project name.
- The fork loses 30 levels and the fade and particle effects.

## Effort

- A few days: a scripted cut of the shared project, a fixed level menu, and a device check.
- Ask AbstractDesigner for permission before publishing the fork.

## Implementation Details

- Source: share link https://arcade.makecode.com/54425-08314-78520-24092, files served by https://makecode.com/api/54425-08314-78520-24092/text. Forum post https://forum.makecode.com/t/roller-abstractdesigner/21856.
- Scratch builds on 2026-12-18 with `pxt build --hw samd51` at pxt-arcade v4.2.2, against a 491,520 byte limit:

| ROLLER build                                                    | Result                |
| --------------------------------------------------------------- | --------------------- |
| Original                                                        | 158,356 bytes over    |
| 21 levels, compressed levels, effects stubbed                   | 21,710 bytes over     |
| 10 levels, as above                                             | 4,576 bytes over      |
| 10 levels, removed levels' loadLevel branches deleted           | Fits, 16,896 free     |
| As above, plus Caterpillar, Bunny Hop and the menu              | 33,470 bytes over     |

- Cuts that worked:
  - Keep the blank level28 and level25, plus 8 of the 38 levels loadLevel picks. Delete the other tilemaps from tilemap.g.ts and tilemap.g.jres.
  - Store each kept tilemap's tile layer and walls image run-length encoded, decoded at load by a small rollerRle namespace (new) into tiles.createTilemap's arguments.
  - Stub the Extra Effects and Color Fading calls with no-ops, and drop both extensions.
  - Empty the loadLevel branches whose levels were removed, which saved about 21 KB of setup code and music.
- Left to do: the level select menus still list removed levels, and picking one loads nothing.
- The pxt-loading dependency's tag carries an escaped `\#`, which pxt install rejects until it is a plain `#`.
