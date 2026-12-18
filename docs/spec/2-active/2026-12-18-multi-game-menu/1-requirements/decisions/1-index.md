---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu: Decisions

Every decision the requirements rest on, all resolved, and the assumptions they proceed on. D numbers run on into the design's decisions.

- [2-games-and-sources.md](2-games-and-sources.md) - D1 which games, D2 game code in its own repo, D6 the pxt-arcade games built from Microsoft's pages at a release tag
- [3-playing.md](3-playing.md) - D3 quitting to the menu through the menu button, D4 one high score per game
- [4-versions.md](4-versions.md) - D5 an optional tag per game in the config file

## Assumptions

- Checked during design, 2026-12-18, by a scratch build: the six games and the menu extension take 460,042 bytes of the 491,520 pxt allows, which is 512 KB less the settings store. Minos would have added 54,854 bytes, past the limit, so D8 in the design leaves it out. D9 then drops Delivery, freeing 13,010 bytes more.
- RAM holds while one game runs. Each game's globals take a word each before it is picked; their objects are built only when it starts.

Checked during design, 2026-12-18: every pxt-arcade page at v4.2.2 wraps into a start function; no game or extension binds controller.menu (Arcade controller library); Ping! needs controller.player2 (Arcade controller library) for its second paddle, so the computer plays it on the ARCADE Max.
