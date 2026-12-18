import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { FlashSizeChecker } from "./flash-size-checker"
import type { GameConfigEntry, GamesConfig } from "./games-config"
import { GamesConfigReader } from "./games-config-reader"
import { GamesRegistryBuilder } from "./games-registry-builder"
import { GameSourceFetcher } from "./game-source-fetcher"
import { PxtJson, PxtJsonFactory } from "./pxt-json-factory"
import { PxtModulesReader } from "./pxt-modules-reader"
import { GamesWrapper, PageGame } from "./games-wrapper"

const GENERATED = "generated"

export class BundleCommand {
    static async bundle(repoRoot: string): Promise<number> {
        const config = GamesConfigReader.read(readFileSync(join(repoRoot, "games.json"), "utf8"))
        const base = JSON.parse(readFileSync(join(repoRoot, "pxt.base.json"), "utf8")) as PxtJson
        const pages = await BundleCommand.readPages(config)
        const dependencies = [...pages.map(page => page.dependencies), ...await BundleCommand.buildGitHubDependencies(config)]
        BundleCommand.writePxtJson(repoRoot, PxtJsonFactory.build(base, dependencies, []))
        execFileSync("pxt", ["install", "--hw", "samd51"], { cwd: repoRoot, stdio: "inherit" })
        const wrapping = new GamesWrapper(PxtModulesReader.read(join(repoRoot, "pxt_modules"))).wrapAll(pages)
        if (wrapping.kind === "refused") {
            console.error(wrapping.message)
            return 1
        }
        const generatedFiles = BundleCommand.writeGenerated(repoRoot, wrapping.files, config.games)
        BundleCommand.writePxtJson(repoRoot, PxtJsonFactory.build(base, dependencies, generatedFiles))
        console.log(`Bundled ${config.games.length} games into ${GENERATED}/`)
        return 0
    }

    static checkFlash(uf2Path: string): number {
        const outcome = FlashSizeChecker.check(readFileSync(uf2Path))
        switch (outcome.kind) {
            case "fits":
                console.log(`Flash: ${outcome.usedBytes} bytes used, ${outcome.freeBytes} bytes free`)
                return 0
            case "too-big":
                console.error(`Flash: ${outcome.usedBytes} bytes used, ${outcome.overBytes} bytes over the settings store`)
                return 1
        }
    }

    private static async readPages(config: GamesConfig): Promise<PageGame[]> {
        const pageGames = config.games.filter(game => game.source.kind === "pxt-arcade-page")
        return Promise.all(pageGames.map(game => GamesWrapper.readPage(game, GameSourceFetcher.fetchPage)))
    }

    private static async buildGitHubDependencies(config: GamesConfig): Promise<Record<string, string>[]> {
        const githubGames = config.games.flatMap(game => game.source.kind === "github" ? [game.source] : [])
        return Promise.all(githubGames.map(async source => ({
            [source.repo.split("/")[1]]: `github:${source.repo}#${await GameSourceFetcher.pinGitHubRef(source)}`,
        })))
    }

    private static writePxtJson(repoRoot: string, pxtJson: PxtJson): void {
        writeFileSync(join(repoRoot, "pxt.json"), JSON.stringify(pxtJson, null, 4) + "\n")
    }

    // returns the written files in pxt.json order: every game's assets, every game's code, then the registry
    private static writeGenerated(repoRoot: string, files: Map<string, string>, games: GameConfigEntry[]): string[] {
        rmSync(join(repoRoot, GENERATED), { recursive: true, force: true })
        const registryPath = `${GENERATED}/games.g.ts`
        const allFiles = new Map([...files, [registryPath, GamesRegistryBuilder.build(games)]])
        allFiles.forEach((content, path) => {
            mkdirSync(join(repoRoot, path, ".."), { recursive: true })
            writeFileSync(join(repoRoot, path), content)
        })
        return [...allFiles.keys()]
    }
}
