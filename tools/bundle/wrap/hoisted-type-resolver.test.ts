import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { HoistedTypeResolver } from "./hoisted-type-resolver"
import { TypesResolved } from "./types-resolved"
import { WrapRefused } from "./wrap-refused"

const ARCADE_LIB = "arcade-lib.d.ts"
const resolver = new HoistedTypeResolver(new Map([
    [ARCADE_LIB, readFileSync(new URL(`../test-fixtures/${ARCADE_LIB}`, import.meta.url), "utf8")],
]))

function resolve(variable: string, ...lines: string[]) {
    return resolver.resolve(lines.join("\n"), "", [variable], "page@v4.2.2")
}

describe("HoistedTypeResolver", () => {
    describe("resolve", () => {
        it("names a library class", () => {
            expect(resolve("car", "let car = sprites.create(img`.`)")).toEqual(new TypesResolved(new Map([["car", "Sprite"]])))
        })

        it("names a primitive", () => {
            expect(resolve("gravity", "let gravity = 0")).toEqual(new TypesResolved(new Map([["gravity", "number"]])))
        })

        it("widens a literal type to its base", () => {
            expect(resolve("limit", "const size = 8", "const limit = size")).toEqual(new TypesResolved(new Map([["limit", "number"]])))
        })

        it("names a page's own enum", () => {
            expect(resolve("direction", "enum Direction { Up, Down }", "let direction = Direction.Up"))
                .toEqual(new TypesResolved(new Map([["direction", "Direction"]])))
        })

        it("names the inferred return of an unannotated function", () => {
            const outcome = resolve("playerOne",
                "const playerOne = createPlayer(info.player1)",
                "function createPlayer(player: info.PlayerInfo) { return sprites.create(img`.`) }")

            expect(outcome).toEqual(new TypesResolved(new Map([["playerOne", "Sprite"]])))
        })

        it("names a library type with its namespace", () => {
            expect(resolve("player", "let player = info.player1"))
                .toEqual(new TypesResolved(new Map([["player", "info.PlayerInfo"]])))
        })

        it("keeps a declared type as written", () => {
            expect(resolve("player", "let player: info.PlayerInfo = info.player1"))
                .toEqual(new TypesResolved(new Map([["player", "info.PlayerInfo"]])))
        })

        it("refuses naming the variable and its line when the checker gives any", () => {
            expect(resolve("x", "info.player1", "let x = undefined as any"))
                .toEqual(new WrapRefused("page@v4.2.2", 2, "the checker types x as any"))
        })

        it("refuses an anonymous object type", () => {
            expect(resolve("shape", "let shape = { a: 1 }"))
                .toEqual(new WrapRefused("page@v4.2.2", 1, "the checker types shape as an anonymous object type"))
        })
    })
})
