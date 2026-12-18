---
created: 2026-12-18
updated: 2026-12-18
---

# Handoff To Review: Multi Game Menu

2026-12-18, base 1a2241c, gate `make test` (66 tests pass; the repo's AGENTS.md declares no gate). make build also passes: 434,944 bytes used, 40,192 free.

- Delivery is dropped at the owner's request during the build, recorded as D9 in 2-design/7-decisions.md. The bundle holds five games and the fixtures are the four pages it wraps. The high score acceptance check uses a Bunny Hop loss, since Delivery was the only page game that wins.
- HoistedTypeResolver (Bundle) writes types with TypeFormatFlags.UseFullyQualifiedType. Without it the checker wrote an inferred info.PlayerInfo as PlayerInfo, which pxt cannot resolve.
- Classes the design did not name, each now in 5-interfaces.md or 6-wrap-interfaces.md: PxtModulesReader, GamesWrapper with PageGame, GamesWrapped and GameRefused, LiteralExpressions, GameFileEmitter, and cli.ts. KindNamespaceRenamer.isKindNamespace and GameWrapper.buildNamespaceName became public, as StatementClassifier and GamesRegistryBuilder read them.
- Each union state and value class has its own file, one class per file, where the design grouped them with their producer.
- The Makefile gains a setup target: npm install removes node_modules/pxtcli.json, which pxt target arcade writes and pxt install needs.
- The GitHub game's dependency key is its repo name, make-code-arcade-jumpy-platformer.
- GameMenu.pickGame (Bundle) uses miniMenu.Button.A, since arcade-mini-menu takes its own Button enum, and waits for A's release. The Quit to menu entry reads QUIT TO MENU, matching the system menu's other entries, with a drawn house icon.
- Jumpy Platformer's repo: its default branch is renamed from master to main at the owner's request, and v1.1.0 tags the merge of start-from-function. It also updates docs/developer/build.md, whose Pages row named master.
- Task 1's spike lives on branch spike-asset-renaming rather than outside the repo, so the owner could flash it from another machine. It passed on the device, and gained an arcade-mini-menu list at the owner's request.
- Task 15, the acceptance criteria on the ARCADE Max, is not yet run.

Findings cleared:
No findings cleared.
