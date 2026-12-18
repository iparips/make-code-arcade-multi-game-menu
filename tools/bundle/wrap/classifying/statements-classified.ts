import type ts from "typescript"

export class StatementsClassified {
    readonly kind = "classified" as const
    constructor(
        readonly kindNamespaces: ts.Statement[],
        readonly declarations: ts.Statement[],
        readonly splitVariables: ts.VariableDeclaration[],
        // every other statement, split variable statements included, in source order
        readonly startBody: ts.Statement[],
    ) {}
}
