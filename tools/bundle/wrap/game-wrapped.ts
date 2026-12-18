import type { JresFile } from "./wrap-input"

export class GameWrapped {
    readonly kind = "wrapped" as const
    constructor(readonly gameId: string, readonly gameCode: string, readonly assetJres: JresFile | null, readonly assetCode: string | null) {}
}
