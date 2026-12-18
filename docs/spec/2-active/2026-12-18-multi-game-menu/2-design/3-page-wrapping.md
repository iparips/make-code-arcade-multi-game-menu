---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Design: Wrapping A pxt-arcade Page

How the bundling script (Bundle, new) turns one microsoft/pxt-arcade docs page into a game the menu can start, per D6. Minos takes the same path from its folder, per D7 in [7-decisions.md](7-decisions.md). Signatures are in [5-interfaces.md](5-interfaces.md).

## The Five Pages At v4.2.2

Read 2026-12-18 from raw.githubusercontent.com/microsoft/pxt-arcade/v4.2.2/docs.

| Page                          | Fences                     | Kind namespace      | Assets                      | Variables the checker types         |
|-------------------------------|----------------------------|---------------------|-----------------------------|-------------------------------------|
| blocks-games/space-destroyer  | blocks                     | none                | none                        | none: every global is annotated     |
| blocks-games/bunny-hop        | blocks, package: animation | SpriteKind.Obstacle | none                        | bunny, gravity                      |
| javascript-games/ping         | typescript                 | none                | none                        | playerOne, playerTwo, and three lets |
| javascript-games/delivery     | typescript, jres           | SpriteKind.Object   | 6 tiles, tilemap level      | car                                 |
| javascript-games/caterpillar  | typescript, jres           | SpriteKind.Tail     | 2 tiles, tilemap level      | caterpillarHead, and five lets      |

Every page wraps under the rules below. The fixture test in [unit-tests/3-wrap-classifying.md](unit-tests/3-wrap-classifying.md) holds that claim against copies of all five.

## Why Declarations Stay Global

Delivery registers its controller handlers on lines 7 to 141 and declares car, which they move, on line 150. Bunny Hop does the same with bunny. Top-level variables are globals in pxt, so a handler that runs later reads the value set later.

Inside a function they would be locals captured by closures. pxt defines a nested function only once the last local it captures is declared (pxtcompiler.js:12395-12416), so its handling of a closure built before its local exists differs from JavaScript's. Keeping every variable and function at the game's namespace level keeps the page's own semantics, with nothing to prove.

## Parsing With The Editor's Own Reader

- PxtGalleryPageReader (Bundle, new) calls pxt.gallery.parseExampleMarkdown (pxt-core), the function the editor uses to open a gallery page. It takes the first blocks or typescript fence, the package fence and the jres fence.
- A blocks fence holds TypeScript, which the editor decompiles to blocks. Both kinds take the same path.
- The code is parsed with typescript 4.8.3, pxt-core 13.3.3's own devDependency. pxt compiles with a TypeScript 2.6.1 fork bundled in built/pxt.js, so the script writes only plain type names, such as Sprite or info.PlayerInfo, that both versions read alike.

## Rewriting In Five Steps

1. Read the page: code, package dependencies, jres.
2. Rename assets: every jres key and tilemap id gains the game's prefix, `caterpillar_`. pxt.emitTilemapsFromJRes (pxt-core) then writes the asset code.
3. Rename references in the code: page-declared kinds and assets, with edits placed by the syntax tree, never by a text search.
4. Type the variables that need it, with the TypeScript checker.
5. Emit one file: the kind namespaces, then the game namespace holding the declarations and start().

### Asset names clash at runtime

Delivery, Caterpillar and Jumpy Platformer each name a tilemap level and tiles myTiles.tile1. Two `namespace myTiles` blocks declaring tile1 fail to compile. Worse, tilemap\`level\` is looked up at runtime by helpers._getFactoryInstance (Arcade game library), which returns the first registered factory that knows the name, so every game would load one game's level.

| Reference in the page | Becomes                          |
|-----------------------|----------------------------------|
| jres key tile1        | caterpillar_tile1                |
| jres tilemap id level | caterpillar_level                |
| myTiles.tile1         | myTiles.caterpillar_tile1        |
| tilemap\`level\`      | tilemap\`caterpillar_level\`     |
| assets.tile\`tile1\`  | assets.tile\`caterpillar_tile1\` |

Tileset entries inside the jres, and any displayName, are renamed the same way. Jumpy Platformer keeps its own names, since its renamed neighbours can no longer meet them.

### Kind namespaces are lifted and prefixed

A kind namespace is a top-level namespace whose every member is `export const X = N.create()`, as `namespace SpriteKind { export const Tail = SpriteKind.create() }`. Nested in the game namespace it would hide the global SpriteKind, and SpriteKind.Player would stop resolving. So it moves out to global scope, each member renamed `caterpillar_Tail`, and each `SpriteKind.Tail` in the page follows. Two games declaring Coin then never collide.

## Where Each Top-Level Statement Goes

| Statement                                            | Goes to                                                          |
|------------------------------------------------------|------------------------------------------------------------------|
| Kind namespace                                       | Global scope, above the game namespace, members prefixed         |
| function, enum, interface, type alias, class         | Game namespace, unchanged                                        |
| const with a literal initialiser                     | Game namespace, unchanged                                        |
| Variable with no initialiser                         | Game namespace, unchanged                                        |
| let, or const with any other initialiser             | Typed declaration in the namespace, assignment in start() in place |
| Any other statement                                  | start(), in source order                                         |

- A literal is a number, string, boolean, null or undefined, a negative number, a template with no substitutions, an img or hex tagged template, or an array of literals.
- A let splits even with a literal, so a statement that reads it before its declaration sees what it saw before.
- A const with a literal stays, since TypeScript rejects reading a const before its declaration. A const that splits becomes a let.

### The checker names each type

HoistedTypeResolver (Bundle, new) builds a TypeScript program from the renamed page, the game's asset code, and every .ts and .d.ts file listed by the packages under pxt_modules. It takes the declared type of each split variable, widens a literal type to its base, and writes it with TypeChecker.typeToString (TypeScript). car becomes Sprite, direction becomes Direction.

## When A Page Will Not Wrap

The script refuses, names the game, the page, the line and the reason, and exits non-zero having written nothing. A build includes exactly the configured games, so it never drops one quietly. It refuses on:

- no blocks or typescript fence, such as a python page
- a syntax error the parser reports
- a top-level namespace that is not a kind namespace, or an import, export, declare or destructuring declaration
- a top-level name equal to start or the game's namespace name
- a split variable whose type the checker gives as any, or as an anonymous object type Static TypeScript cannot spell

The owner's ways forward are an older tag for that page, or D6's fallback: an export repo edited by hand, listed as a GitHub source.
