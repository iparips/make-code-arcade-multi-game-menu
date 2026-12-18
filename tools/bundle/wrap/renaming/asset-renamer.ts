import ts from "typescript"
import { pxtCore } from "../reading"
import { RenamedAssets } from "./renamed-assets"
import { SourceEdit } from "./source-edit"
import type { JresFile } from "../wrap-input"

interface JresEntry { id?: string; displayName?: string; tileset?: string[]; namespace?: string }

const DEFAULTS_KEY = "*"
const ASSET_TAGS = ["tilemap", "assets.tilemap", "assets.tile", "assets.image", "assets.animation"]

export class AssetRenamer {
    static renameJres(jres: JresFile, prefix: string): RenamedAssets {
        const entries = jres as Record<string, JresEntry>
        const namespace = entries[DEFAULTS_KEY]?.namespace ?? "myTiles"
        const newNameByOld = AssetRenamer.buildNewNames(entries, prefix)
        const renamed = Object.fromEntries(Object.entries(entries).map(([key, entry]) => key === DEFAULTS_KEY
            ? [key, entry]
            : [prefix + key, AssetRenamer.renameEntry(entry, prefix, namespace, newNameByOld)]))
        return new RenamedAssets(renamed, namespace, newNameByOld)
    }

    static buildAssetCode(assets: RenamedAssets): string {
        return pxtCore.emitTilemapsFromJRes(assets.jres)
    }

    static rewriteReferences(source: ts.SourceFile, assets: RenamedAssets): SourceEdit[] {
        const edits: SourceEdit[] = []
        const visit = (node: ts.Node): void => {
            const edit = AssetRenamer.buildReferenceEdit(node, assets)
            if (edit) {
                edits.push(edit)
            }
            ts.forEachChild(node, visit)
        }
        visit(source)
        return edits
    }

    private static buildNewNames(entries: Record<string, JresEntry>, prefix: string): Map<string, string> {
        const newNameByOld = new Map<string, string>()
        Object.entries(entries).filter(([key]) => key !== DEFAULTS_KEY).forEach(([key, entry]) => {
            newNameByOld.set(key, prefix + key)
            AssetRenamer.getAliases(entry).forEach(alias => newNameByOld.set(alias, prefix + alias))
        })
        return newNameByOld
    }

    private static getAliases(entry: JresEntry): string[] {
        return [entry.id, entry.displayName].filter((alias): alias is string => !!alias)
    }

    private static renameEntry(entry: JresEntry, prefix: string, namespace: string, newNameByOld: Map<string, string>): JresEntry {
        const renamed: JresEntry = { ...entry }
        if (entry.id) renamed.id = prefix + entry.id
        if (entry.displayName) renamed.displayName = prefix + entry.displayName
        if (entry.tileset) renamed.tileset = entry.tileset.map(tile => AssetRenamer.renameTilesetEntry(tile, namespace, newNameByOld))
        return renamed
    }

    private static renameTilesetEntry(tile: string, namespace: string, newNameByOld: Map<string, string>): string {
        const key = tile.slice(namespace.length + 1)
        const isOwnTile = tile.startsWith(namespace + ".") && newNameByOld.has(key)
        return isOwnTile ? `${namespace}.${newNameByOld.get(key)}` : tile
    }

    // null when the node names none of the renamed assets
    private static buildReferenceEdit(node: ts.Node, assets: RenamedAssets): SourceEdit | null {
        if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === assets.namespace) {
            const newName = assets.newNameByOld.get(node.name.text)
            return newName ? new SourceEdit(node.name.getStart(), node.name.getEnd(), newName) : null
        }
        if (ts.isTaggedTemplateExpression(node) && ASSET_TAGS.includes(node.tag.getText())) {
            return AssetRenamer.buildTemplateEdit(node.template, assets)
        }
        return null
    }

    private static buildTemplateEdit(template: ts.TemplateLiteral, assets: RenamedAssets): SourceEdit | null {
        const newName = ts.isNoSubstitutionTemplateLiteral(template) ? assets.newNameByOld.get(template.text.trim()) : undefined
        return newName ? new SourceEdit(template.getStart(), template.getEnd(), `\`${newName}\``) : null
    }
}
