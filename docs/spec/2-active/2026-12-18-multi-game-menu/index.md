---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu

## Status

Active.

| Stage        | Reviewed   | Findings                   |
|--------------|------------|----------------------------|
| Requirements | 2026-12-18 | 7: 6 fixed, 1 rejected     |
| Design       | 2026-12-18 | 11: 11 fixed               |
| Build        | 2026-12-18 | 4: 4 fixed                 |

Several MakeCode Arcade games in one firmware image for the Kitronik ARCADE Max, picked from a menu at start-up.

## Files

- [1-requirements/1-discovery.md](1-requirements/1-discovery.md): research from the idea stage. Hardware limits, game sizes and the routes explored.
- [1-requirements/2-requirements.md](1-requirements/2-requirements.md): what the bundle must do.
- [1-requirements/decisions/1-index.md](1-requirements/decisions/1-index.md): D1 to D6, all resolved, and the assumptions.
  - [2-games-and-sources.md](1-requirements/decisions/2-games-and-sources.md): D1 which games, D2 game code in its own repo, D6 building from pxt-arcade pages.
  - [3-playing.md](1-requirements/decisions/3-playing.md): D3 quitting to the menu, D4 one high score per game.
  - [4-versions.md](1-requirements/decisions/4-versions.md): D5 an optional tag per game.
- [1-requirements/4-acceptance-criteria.md](1-requirements/4-acceptance-criteria.md): the checks a person runs on the device.
- [1-requirements/5-review.md](1-requirements/5-review.md): the requirements review's findings and outcomes.
- [2-design/1-prompt.md](2-design/1-prompt.md): the prompt that started the design session. Spent.
- [2-design/2-design.md](2-design/2-design.md): the design's goal, behaviour change and sequence, spec corrections, and links to its topic files.
- [2-design/3-page-wrapping.md](2-design/3-page-wrapping.md): how the build wraps a pxt-arcade page, checked against all four the bundle uses at v4.2.2.
- [2-design/4-bundle.md](2-design/4-bundle.md): repo layout, games.json, the build pipeline, the menu on the device, credits and flash.
- [2-design/5-interfaces.md](2-design/5-interfaces.md) and [2-design/6-wrap-interfaces.md](2-design/6-wrap-interfaces.md): every new signature.
- [2-design/7-decisions.md](2-design/7-decisions.md): D10 splitting the wrap folder, D9 dropping Delivery, D8 leaving Minos out to fit in flash, D7 which it superseded, and the design's assumptions.
- [2-design/unit-tests/1-index.md](2-design/unit-tests/1-index.md): the Vitest plan for the bundling script.
  - [2-wrap-renaming.md](2-design/unit-tests/2-wrap-renaming.md): reading a page, renaming assets and kinds.
  - [3-wrap-classifying.md](2-design/unit-tests/3-wrap-classifying.md): sorting statements, typing variables, the fixture test.
  - [4-bundle-script.md](2-design/unit-tests/4-bundle-script.md): config, pxt.json, registry and flash check.
- [2-design/8-tasks.md](2-design/8-tasks.md): the build order.
- [2-design/9-jumpy-platformer.md](2-design/9-jumpy-platformer.md): Jumpy Platformer's repo change and its docs' replacement text.
- [2-design/10-review.md](2-design/10-review.md): the design review's findings and outcomes.
- [3-build/1-prompt.md](3-build/1-prompt.md): the prompt that starts the build session.
- [3-build/2-review-prompt.md](3-build/2-review-prompt.md): the prompt that starts the build's review session.
- [3-build/3-handoff-to-review.md](3-build/3-handoff-to-review.md): the builder's handover: base commit, gate, departures.
- [3-build/4-review.md](3-build/4-review.md): the build review's findings and outcomes.
- [3-build/5-pr-description.md](3-build/5-pr-description.md): the pull request's title and body.
- [3-build/review-test-coverage/1-index.md](3-build/review-test-coverage/1-index.md): the build's test coverage, by class and method, with its gaps.
