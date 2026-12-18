---
created: 2026-12-18
updated: 2026-12-18
---

# Build Test Coverage: Wrap Package

The classes under tools/bundle/wrap/. Legend and gaps summary in [1-index.md](1-index.md).

## PxtGalleryPageReader (Bundle, new)

### read

```text
read(gameId, origin, markdown)
  [y] no fence, or python only -> null
  [y] jres fence -> parsed jres
  [y] package fence -> dependencies, else {}
```

- pxt-gallery-page-reader.test.ts: five tests over the fixture pages. Gaps: none.

## AssetRenamer (Bundle, new)

### renameJres, buildAssetCode, rewriteReferences

```text
renameJres(jres, prefix)
  [y] every key but "*" prefixed; id and displayName prefixed
  [y] tileset entry of a renamed tile follows; a library tile stays
buildAssetCode(assets)
  [y] pxt.emitTilemapsFromJRes on the renamed jres
rewriteReferences(source, assets)
  [y] <namespace>.<renamed> -> prefixed
  [y] asset tagged template naming a renamed asset -> prefixed
  [y] plain string, other template, unknown asset -> unchanged
```

- asset-renamer.test.ts: six tests. Gaps: none.

## KindNamespaceRenamer (Bundle, new)

### rewrite, isKindNamespace

```text
rewrite(source, prefix)
  [y] kind member declaration and SpriteKind.<member> -> prefixed
  [y] library kind, SpriteKind.Player -> unchanged
  [y] namespace holding anything else -> not a kind namespace, unchanged
```

- kind-namespace-renamer.test.ts: two tests; isKindNamespace also through statement-classifier.test.ts. Gaps: none.

## SourceEdit (Bundle, new)

### applyAll

```text
applyAll(text, edits)
  [y] edits sorted by start, applied from the end
  [y] overlap -> throw naming both ranges
```

- source-edit.test.ts: two tests. Gaps: none.

## StatementClassifier and LiteralExpressions (Bundle, new)

### StatementClassifier.classify

```text
classify(source, namespaceName, origin)
  [y] syntax error -> refuse at its line
  [y] non-kind namespace, import/export/declare, destructuring, start or namespace name -> refuse
  [y] kind namespace -> kindNamespaces
  [y] function, enum, interface, type alias, class -> declarations
  [y] const with literal, or no initialiser -> declarations
  [y] let, or const with other initialiser -> splitVariables and startBody
  [y] anything else -> startBody in source order
```

- statement-classifier.test.ts: twelve tests. LiteralExpressions.isLiteral is [y] through the const-with-literal test, which covers img, hex and arrays. Gaps: none.

## HoistedTypeResolver (Bundle, new)

### resolve

```text
resolve(sourceText, assetCode, variables, origin)
  [y] declared type -> kept as written
  [y] inferred type, literal widened, fully qualified
  [y] any -> refuse
  [y] anonymous object type -> refuse
```

- hoisted-type-resolver.test.ts: nine tests. Gaps: none.

## GameWrapper and GameFileEmitter (Bundle, new)

### GameWrapper.wrap

```text
wrap(input)
  [i] jres -> assets renamed, asset code built (caterpillar fixture)
  [y] classifier refuses -> return it, resolver not called
  [y] resolver refuses -> return it
  [y] GameWrapped from GameFileEmitter.emit
```

### GameFileEmitter.emit

```text
emit(namespaceName, classified, typeByName)
  [y] kind namespaces above the game namespace
  [y] declarations, then typed split lets, inside it
  [y] start(): split statements as assignments, others as written
  [n] split statement with several declarators, one assignment per line
```

- game-wrapper.test.ts: four direct tests and the four fixture pages, each checked for no TypeScript diagnostics of its own.

Gaps: a split statement such as `let a = f(), b = g()` emits one assignment per declarator, untested, since no fixture page has one. The asset path through GameWrapper is reached only by the fixture test, which skips without pxt_modules.
