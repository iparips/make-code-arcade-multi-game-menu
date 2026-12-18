export type JresFile = Record<string, unknown> // the jres fence, parsed

export class WrapInput {
    constructor(readonly gameId: string, readonly origin: string, readonly code: string, readonly jres: JresFile | null) {}
}
