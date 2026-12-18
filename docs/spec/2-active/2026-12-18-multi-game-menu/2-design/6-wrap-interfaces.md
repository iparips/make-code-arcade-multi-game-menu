---
created: 2026-12-18
updated: 2026-12-18
---

# Multi Game Menu Design: Wrap Package Interfaces

tools/bundle/wrap/ (Bundle, new), a whole whose entry is GameWrapper (Bundle, new); tools/bundle/wrap/index.ts names what the rest of the script may import. Every file is new, one class per file, so RenamedAssets, GalleryPage, StatementsClassified, TypesResolved, GameWrapped and WrapRefused each have their own. Per D10, three sub-folders hold the clusters, each with an index.ts naming what wrap/ may import: renaming/ (AssetRenamer, RenamedAssets, KindNamespaceRenamer, SourceEdit), classifying/ (StatementClassifier, StatementsClassified, LiteralExpressions) and reading/ (PxtGalleryPageReader, GalleryPage, the pxt-core loader). Each value class sits beside the class that builds it. Blocks run in build order. The rules they implement are in [3-page-wrapping.md](3-page-wrapping.md). ts is the typescript 4.8.3 package.

tools/bundle/wrap/wrap-input.ts: one game's code as the wrapper takes it.

```typescript
export class WrapInput {
  constructor(readonly gameId: string, readonly origin: string, readonly code: string, readonly jres: JresFile | null) {}
}
export type JresFile = Record<string, unknown> // the jres fence, parsed
```

tools/bundle/wrap/reading/pxt-gallery-page-reader.ts: wraps pxt.gallery.parseExampleMarkdown (pxt-core).

```typescript
export class PxtGalleryPageReader {
  // null when the page has no blocks or typescript fence
  static read(gameId: string, origin: string, markdown: string): GalleryPage | null {}
}
export class GalleryPage {
  constructor(readonly input: WrapInput, readonly dependencies: Record<string, string>) {}
}
```

tools/bundle/wrap/renaming/asset-renamer.ts: prefixes jres keys and tilemap ids, then rewrites the code's references to them.

```typescript
export class AssetRenamer {
  static renameJres(jres: JresFile, prefix: string): RenamedAssets {}
  static buildAssetCode(assets: RenamedAssets): string {} // pxt.emitTilemapsFromJRes (pxt-core)
  static rewriteReferences(source: ts.SourceFile, assets: RenamedAssets): SourceEdit[] {}
}
export class RenamedAssets {
  constructor(readonly jres: JresFile, readonly namespace: string, readonly newNameByOld: Map<string, string>) {}
}
```

tools/bundle/wrap/renaming/kind-namespace-renamer.ts: finds kind namespaces and rewrites their members and references.

```typescript
export class KindNamespaceRenamer {
  static rewrite(source: ts.SourceFile, prefix: string): SourceEdit[] {}
  static isKindNamespace(statement: ts.Statement): statement is ts.ModuleDeclaration {} // StatementClassifier reads it too
}
```

tools/bundle/wrap/classifying/literal-expressions.ts: the literal test in the table in 3-page-wrapping.md.

```typescript
export class LiteralExpressions {
  static isLiteral(expression: ts.Expression): boolean {}
}
```

tools/bundle/wrap/renaming/source-edit.ts: one replacement placed by the syntax tree.

```typescript
export class SourceEdit {
  constructor(readonly start: number, readonly end: number, readonly text: string) {}
  static applyAll(text: string, edits: SourceEdit[]): string {} // throws on overlapping edits
}
```

tools/bundle/wrap/classifying/statement-classifier.ts: sorts the top-level statements per the table in 3-page-wrapping.md.

```typescript
export class StatementClassifier {
  static classify(source: ts.SourceFile, namespaceName: string, origin: string): ClassificationOutcome {}
}
export type ClassificationOutcome = StatementsClassified | WrapRefused
export class StatementsClassified {
  readonly kind = "classified" as const
  constructor(readonly kindNamespaces: ts.Statement[], readonly declarations: ts.Statement[], readonly splitVariables: ts.VariableDeclaration[], readonly startBody: ts.Statement[]) {}
}
```

tools/bundle/wrap/hoisted-type-resolver.ts: types the split variables with the TypeScript checker.

```typescript
export class HoistedTypeResolver {
  constructor(private readonly libraryFiles: Map<string, string>) {}
  resolve(sourceText: string, assetCode: string, variables: string[], origin: string): TypeResolution {}
}
export type TypeResolution = TypesResolved | WrapRefused
export class TypesResolved {
  readonly kind = "resolved" as const
  constructor(readonly typeByName: Map<string, string>) {}
}
```

tools/bundle/wrap/game-wrapper.ts: the entry; runs the five steps and builds the game file.

```typescript
export class GameWrapper {
  constructor(private readonly typeResolver: HoistedTypeResolver) {}
  wrap(input: WrapInput): WrapOutcome {}
  static buildNamespaceName(gameId: string): string {} // jumpyPlatformer -> JumpyPlatformer; GamesRegistryBuilder reads it too
}
// tools/bundle/wrap/game-file-emitter.ts: writes the kind namespaces, then the game namespace with start()
export class GameFileEmitter {
  static emit(namespaceName: string, classified: StatementsClassified, typeByName: Map<string, string>): string {}
}
export type WrapOutcome = GameWrapped | WrapRefused
export class GameWrapped {
  readonly kind = "wrapped" as const
  constructor(readonly gameId: string, readonly gameCode: string, readonly assetJres: JresFile | null, readonly assetCode: string | null) {}
}
export class WrapRefused {
  readonly kind = "refused" as const
  constructor(readonly origin: string, readonly line: number, readonly reason: string) {}
  buildMessage(gameId: string): string {} // "<id>: cannot wrap <origin>, line <n>: <reason>"
}
```
