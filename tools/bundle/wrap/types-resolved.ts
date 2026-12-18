export class TypesResolved {
    readonly kind = "resolved" as const
    constructor(readonly typeByName: Map<string, string>) {}
}
