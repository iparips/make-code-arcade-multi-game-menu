import type { GameConfigEntry, PxtArcadePageSource } from "./games-config"
import { GameWrapped, GameWrapper, HoistedTypeResolver, PxtGalleryPageReader, WrapInput } from "./wrap"

export class PageGame {
    constructor(readonly input: WrapInput, readonly dependencies: Record<string, string>) {}
}

export type GamesWrapping = GamesWrapped | GameRefused

export class GamesWrapped {
    readonly kind = "wrapped" as const
    constructor(readonly files: Map<string, string>) {}
}

export class GameRefused {
    readonly kind = "refused" as const
    constructor(readonly message: string) {}
}

// Wraps every page game before anything is written, so one refusal leaves the last build in place.
export class GamesWrapper {
    private readonly wrapper: GameWrapper

    constructor(libraryFiles: Map<string, string>) {
        this.wrapper = new GameWrapper(new HoistedTypeResolver(libraryFiles))
    }

    static async readPage(game: GameConfigEntry, fetchPageFn: (source: PxtArcadePageSource) => Promise<string>): Promise<PageGame> {
        const source = game.source as PxtArcadePageSource
        const origin = `microsoft/pxt-arcade@${source.tag}:docs/${source.page}.md`
        const page = PxtGalleryPageReader.read(game.id, origin, await fetchPageFn(source))
        if (!page) {
            throw new Error(`${game.id}: cannot wrap ${origin}: it has no blocks or typescript fence`)
        }
        return new PageGame(page.input, page.dependencies)
    }

    wrapAll(pages: PageGame[]): GamesWrapping {
        const wrapped: GameWrapped[] = []
        for (const page of pages) {
            const outcome = this.wrapper.wrap(page.input)
            if (outcome.kind === "refused") {
                return new GameRefused(outcome.buildMessage(page.input.gameId))
            }
            wrapped.push(outcome)
        }
        return new GamesWrapped(GamesWrapper.buildFiles(wrapped))
    }

    private static buildFiles(games: GameWrapped[]): Map<string, string> {
        const assetFiles = games.flatMap(game => game.assetJres ? [
            [`generated/${game.gameId}/assets.g.jres`, JSON.stringify(game.assetJres, null, 4)],
            [`generated/${game.gameId}/assets.g.ts`, game.assetCode ?? ""],
        ] as [string, string][] : [])
        const gameFiles = games.map(game => [`generated/${game.gameId}/game.g.ts`, game.gameCode] as [string, string])
        return new Map([...assetFiles, ...gameFiles])
    }
}
