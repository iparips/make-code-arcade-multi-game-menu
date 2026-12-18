# Multi Game Menu

Several MakeCode Arcade games in one firmware image for the Kitronik ARCADE Max. At power-on a menu lists the games; Up and Down choose one, and A starts it. The menu button's "Quit to menu" entry, or the reset button, returns to the menu.

## Build And Install

Needs Node.js 22, pxt (`npm install -g pxt`) and git.

```bash
make setup    # once per checkout: npm packages and the Arcade target
make test     # unit tests for the bundling script
make build    # fetch and wrap the games, build the UF2, print the flash used and free
make install  # build, then copy the UF2 to an ARCADE Max in bootloader mode
```

For make install, plug in the ARCADE Max and double-press reset so it mounts as a drive.

## Choosing The Games

games.json lists the games a build includes, in menu order. Each entry names a microsoft/pxt-arcade docs page at a release tag, or a GitHub repo at an optional tag or commit. The bundling script under tools/bundle moves each page's start-up code into a start function the menu calls, and renames its assets so no two games share one.

## Credits

- Jumpy Platformer, Microsoft Corporation: [iparips/make-code-arcade-jumpy-platformer at v1.1.0](https://github.com/iparips/make-code-arcade-jumpy-platformer/tree/v1.1.0), restructured from Microsoft's gallery game.
- Space Destroyer, Microsoft Corporation: [docs/blocks-games/space-destroyer.md at v4.2.2](https://github.com/microsoft/pxt-arcade/blob/v4.2.2/docs/blocks-games/space-destroyer.md).
- Bunny Hop, Microsoft Corporation: [docs/blocks-games/bunny-hop.md at v4.2.2](https://github.com/microsoft/pxt-arcade/blob/v4.2.2/docs/blocks-games/bunny-hop.md).
- Ping!, Microsoft Corporation: [docs/javascript-games/ping.md at v4.2.2](https://github.com/microsoft/pxt-arcade/blob/v4.2.2/docs/javascript-games/ping.md).
- Caterpillar, Microsoft Corporation: [docs/javascript-games/caterpillar.md at v4.2.2](https://github.com/microsoft/pxt-arcade/blob/v4.2.2/docs/javascript-games/caterpillar.md).
- arcade-mini-menu, Richard Knoll: [riknoll/arcade-mini-menu at v0.1.0](https://github.com/riknoll/arcade-mini-menu/tree/v0.1.0).

All are under the MIT licence; THIRD-PARTY-NOTICES holds each holder's text. A games.json change that adds a holder updates both files in the same commit.
