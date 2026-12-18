---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: Wrap Package, Classifying And Wrapping

## StatementClassifier (Bundle, new)

### classify

Tests in tools/bundle/wrap/statement-classifier.test.ts. One case per row of the table in [3-page-wrapping.md](../3-page-wrapping.md).

```text
kind namespace
  goes to kindNamespaces
function, enum, interface, type alias, class
  go to declarations
const with a literal, including img and hex templates and arrays of literals
  goes to declarations
const with a call initialiser
  goes to splitVariables
let with a literal
  goes to splitVariables
variable with no initialiser
  goes to declarations
expression statement, if, for
  go to startBody in source order
refuses, naming the line
  for a namespace that is not a kind namespace
  for import, export or declare
  for a destructuring declaration
  for a top-level start, or a name equal to the game namespace
```

## HoistedTypeResolver (Bundle, new)

### resolve

Tests in tools/bundle/wrap/hoisted-type-resolver.test.ts, with test-fixtures/arcade-lib.d.ts as the library.

```text
let car = sprites.create(img`.`)
  names Sprite
let gravity = 0
  names number
const limit = size, size being const 8
  names number, widening the literal type 8
let direction = Direction.Up, Direction a page enum
  names Direction
const playerOne = createPlayer(info.player1), createPlayer unannotated
  names Sprite from the function's inferred return
let x = undefined as any
  refuses, naming x and its line
let shape = { a: 1 }
  refuses, as an anonymous object type
```

## GameWrapper (Bundle, new)

### wrap

Tests in tools/bundle/wrap/game-wrapper.test.ts.

```text
code = SourceEdit.applyAll(input.code, kind edits + asset edits)
classified = StatementClassifier.classify(code); refused: return it
types = typeResolver.resolve(code, assetCode, split names); refused: return it
return GameWrapped(kind namespaces, namespace { declarations, typed split declarations, start() { assignments and statements in source order } })
```

```text
small page with a handler above the let it reads
  declares the let at namespace level with its type
  assigns it inside start() after the handler registration, as in the page
kind namespace and an enum
  emits the kind namespace above the game namespace, and the enum inside it
classifier refuses
  returns its WrapRefused without typing anything
fixture pages at v4.2.2, and games/minos, with pxt_modules installed
  wraps each of the six
  each generated game file has no diagnostics of its own under the TypeScript checker, with pxt_modules as its library
  ignores diagnostics inside pxt_modules, which TypeScript 4.8 reports in the libraries themselves
```

## WrapRefused (Bundle, new)

### buildMessage

Tests in tools/bundle/wrap/game-wrapper.test.ts.

```text
return "<gameId>: cannot wrap <origin>, line <line>: <reason>"
```

```text
refusal at line 12 of a v4.2.2 page
  names the game id, the page with its tag, the line and the reason
```
