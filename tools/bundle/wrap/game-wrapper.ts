import ts from "typescript"
import { AssetRenamer } from "./asset-renamer"
import { GameFileEmitter } from "./game-file-emitter"
import { GameWrapped } from "./game-wrapped"
import { HoistedTypeResolver } from "./hoisted-type-resolver"
import { KindNamespaceRenamer } from "./kind-namespace-renamer"
import { RenamedAssets } from "./renamed-assets"
import { SourceEdit } from "./source-edit"
import { StatementClassifier } from "./statement-classifier"
import { WrapInput } from "./wrap-input"
import { WrapRefused } from "./wrap-refused"

export type WrapOutcome = GameWrapped | WrapRefused

export class GameWrapper {
    constructor(private readonly typeResolver: HoistedTypeResolver) {}

    wrap(input: WrapInput): WrapOutcome {
        const prefix = `${input.gameId}_`
        const namespaceName = GameWrapper.buildNamespaceName(input.gameId)
        const assets = input.jres ? AssetRenamer.renameJres(input.jres, prefix) : null
        const code = GameWrapper.renameKindsAndAssets(input.code, prefix, assets)
        const source = GameWrapper.parse(code)
        const classified = StatementClassifier.classify(source, namespaceName, input.origin)
        if (classified.kind === "refused") {
            return classified
        }
        const assetCode = assets ? AssetRenamer.buildAssetCode(assets) : null
        const splitNames = classified.splitVariables.map(declaration => declaration.name.getText())
        const types = this.typeResolver.resolve(code, assetCode ?? "", splitNames, input.origin)
        if (types.kind === "refused") {
            return types
        }
        const gameCode = GameFileEmitter.emit(namespaceName, classified, types.typeByName)
        return new GameWrapped(input.gameId, gameCode, assets?.jres ?? null, assetCode)
    }

    static buildNamespaceName(gameId: string): string {
        return gameId.charAt(0).toUpperCase() + gameId.slice(1)
    }

    private static renameKindsAndAssets(code: string, prefix: string, assets: RenamedAssets | null): string {
        const source = GameWrapper.parse(code)
        const assetEdits = assets ? AssetRenamer.rewriteReferences(source, assets) : []
        return SourceEdit.applyAll(code, [...KindNamespaceRenamer.rewrite(source, prefix), ...assetEdits])
    }

    private static parse(code: string): ts.SourceFile {
        return ts.createSourceFile("game.ts", code, ts.ScriptTarget.Latest, true)
    }
}
