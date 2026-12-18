import ts from "typescript"
import { describe, expect, it } from "vitest"
import { AssetRenamer } from "./asset-renamer"
import { RenamedAssets } from "./renamed-assets"
import { SourceEdit } from "./source-edit"

const TILE_DATA = "hwQQABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=="
const TILEMAP_DATA = "MTAwMTAwMDEwMDAxMDEwMTAx"

function aTile(displayName?: string) {
    return { data: TILE_DATA, mimeType: "image/x-mkcd-f4", tilemapTile: true, ...(displayName ? { displayName } : {}) }
}

function aJres() {
    return {
        transparency16: aTile(),
        tile1: aTile(),
        level: {
            id: "level",
            mimeType: "application/mkcd-tilemap",
            data: TILEMAP_DATA,
            tileset: ["myTiles.transparency16", "sprites.castle.tileGrass1", "myTiles.tile1"],
        },
        "*": { mimeType: "image/x-mkcd-f4", dataEncoding: "base64", namespace: "myTiles" },
    }
}

function rewrite(code: string, assets: RenamedAssets): string {
    const source = ts.createSourceFile("game.ts", code, ts.ScriptTarget.Latest, true)
    return SourceEdit.applyAll(code, AssetRenamer.rewriteReferences(source, assets))
}

describe("AssetRenamer", () => {
    describe("renameJres", () => {
        describe("when the jres holds tiles and a tilemap", () => {
            it("prefixes every key, the tilemap id and its own tiles, keeping library tiles and the namespace entry", () => {
                const assets = AssetRenamer.renameJres(aJres(), "caterpillar_")

                expect(assets.jres).toEqual({
                    caterpillar_transparency16: aTile(),
                    caterpillar_tile1: aTile(),
                    caterpillar_level: {
                        id: "caterpillar_level",
                        mimeType: "application/mkcd-tilemap",
                        data: TILEMAP_DATA,
                        tileset: ["myTiles.caterpillar_transparency16", "sprites.castle.tileGrass1", "myTiles.caterpillar_tile1"],
                    },
                    "*": { mimeType: "image/x-mkcd-f4", dataEncoding: "base64", namespace: "myTiles" },
                })
            })
        })

        it("prefixes a tile's displayName", () => {
            const assets = AssetRenamer.renameJres({ grass: aTile("myGrass") }, "caterpillar_")

            expect(assets.jres).toEqual({ caterpillar_grass: aTile("caterpillar_myGrass") })
        })
    })

    describe("buildAssetCode", () => {
        it("declares the prefixed tiles and registers the prefixed tilemap", () => {
            const code = AssetRenamer.buildAssetCode(AssetRenamer.renameJres(aJres(), "caterpillar_"))

            expect(code).toContain("export const caterpillar_tile1 = image.ofBuffer(hex``);")
            expect(code).toContain(`case "caterpillar_level":`)
            expect(code).not.toMatch(/const tile1 |"level"/)
        })
    })

    describe("rewriteReferences", () => {
        const assets = AssetRenamer.renameJres(aJres(), "caterpillar_")

        it("prefixes a renamed tile named through the namespace", () => {
            expect(rewrite("tiles.getTilesByType(myTiles.tile1)", assets)).toBe("tiles.getTilesByType(myTiles.caterpillar_tile1)")
        })

        it("prefixes renamed assets inside asset templates", () => {
            const code = "tiles.setTilemap(tilemap`level`); tiles.setTilemap(assets.tilemap`level`); f(assets.tile`tile1`)"

            expect(rewrite(code, assets)).toBe(
                "tiles.setTilemap(tilemap`caterpillar_level`); tiles.setTilemap(assets.tilemap`caterpillar_level`); f(assets.tile`caterpillar_tile1`)")
        })

        it("leaves strings, other templates and unknown assets unchanged", () => {
            const code = `let name = "level"; let picture = img\`level\`; let other = myTiles.tile9`

            expect(rewrite(code, assets)).toBe(code)
        })
    })
})
