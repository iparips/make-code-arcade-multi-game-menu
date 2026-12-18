import { describe, expect, it } from "vitest"
import { PxtJson, PxtJsonFactory } from "./pxt-json-factory"

function aBase(files: string[] = []): PxtJson {
    return { name: "multi game menu", dependencies: { device: "*" }, files, preferredEditor: "tsprj" }
}

describe("PxtJsonFactory", () => {
    describe("build", () => {
        it("merges the base's and each game's dependencies, copying other base fields", () => {
            const pxtJson = PxtJsonFactory.build(aBase(), [{ animation: "*" }, { "jumpy platformer": "github:o/r#v1.1.0" }], [])

            expect(pxtJson).toEqual({
                name: "multi game menu",
                dependencies: { device: "*", animation: "*", "jumpy platformer": "github:o/r#v1.1.0" },
                files: [],
                preferredEditor: "tsprj",
            })
        })

        it("lists a dependency two games name at the same version once", () => {
            const pxtJson = PxtJsonFactory.build(aBase(), [{ animation: "*" }, { animation: "*" }], [])

            expect(pxtJson.dependencies).toEqual({ device: "*", animation: "*" })
        })

        it("throws naming the dependency and both versions when two games disagree", () => {
            expect(() => PxtJsonFactory.build(aBase(), [{ animation: "*" }, { animation: "github:o/animation#v2" }], []))
                .toThrow("dependency animation is named at two versions: * and github:o/animation#v2")
        })

        it("lists generated files first and src/main.ts last", () => {
            const pxtJson = PxtJsonFactory.build(aBase(["src/main.ts", "src/game-menu.ts"]), [], ["generated/games.g.ts"])

            expect(pxtJson.files).toEqual(["generated/games.g.ts", "src/game-menu.ts", "src/main.ts"])
        })
    })
})
