---
created: 2026-12-18
updated: 2026-12-18
---

# Unit Tests: Wrap Package, Reading And Renaming

## PxtGalleryPageReader (Bundle, new)

### read

Tests in tools/bundle/wrap/reading/pxt-gallery-page-reader.test.ts.

```text
fences = pxt.gallery.parseExampleMarkdown(markdown)
if no fences or snippetType not blocks or typescript: return null
return GalleryPage(WrapInput(code, parsed jres or null), dependencies)
```

```text
typescript page with a jres fence (caterpillar fixture)
  returns its code and its parsed jres
blocks page with a package fence (bunny-hop fixture)
  returns its code and animation as a dependency
page whose only fence is python
  returns null
page with no fence
  returns null
```

## AssetRenamer (Bundle, new)

### renameJres

Tests in tools/bundle/wrap/renaming/asset-renamer.test.ts.

```text
for each key except "*": newKey = prefix + key; rename displayName the same way
for each tilemap entry: id = prefix + id; each tileset entry "<ns>.<key>" whose key was renamed follows
```

```text
jres with tiles and a tilemap
  prefixes every tile key and the tilemap id
  rewrites the tilemap's tileset entries for renamed tiles
  leaves tileset entries naming library tiles, such as sprites.castle.tileGrass1
  keeps the "*" namespace entry
tile with a displayName
  prefixes the displayName
```

### buildAssetCode

```text
code = pxt.emitTilemapsFromJRes(assets.jres)   (pxt-core)
```

```text
renamed caterpillar jres
  declares myTiles.caterpillar_tile1 and registers tilemap caterpillar_level
  names no unprefixed tile or tilemap
```

### rewriteReferences

```text
myTiles.tile3 where tile3 was renamed
  becomes myTiles.caterpillar_tile3
tilemap`level` and assets.tilemap`level`
  become tilemap`caterpillar_level`
assets.tile`tile1`
  becomes assets.tile`caterpillar_tile1`
a string literal "level" outside a tagged template
  stays unchanged
myTiles.tile9, not in the jres
  stays unchanged
```

## KindNamespaceRenamer (Bundle, new)

### rewrite

Tests in tools/bundle/wrap/renaming/kind-namespace-renamer.test.ts.

```text
namespace SpriteKind { export const Tail = SpriteKind.create() } and SpriteKind.Tail in a handler
  renames the member and the reference to caterpillar_Tail
SpriteKind.Player, a library kind
  stays unchanged
namespace holding anything but export const X = N.create()
  is left alone, for StatementClassifier to refuse
```

## SourceEdit (Bundle, new)

### applyAll

Tests in tools/bundle/wrap/renaming/source-edit.test.ts.

```text
edits out of order
  applies them by position
overlapping edits
  throws naming both positions
```
