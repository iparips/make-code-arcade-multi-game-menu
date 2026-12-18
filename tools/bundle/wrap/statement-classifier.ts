import ts from "typescript"
import { KindNamespaceRenamer } from "./kind-namespace-renamer"
import { LiteralExpressions } from "./literal-expressions"
import { StatementsClassified } from "./statements-classified"
import { WrapRefused } from "./wrap-refused"

export type ClassificationOutcome = StatementsClassified | WrapRefused

type Destination = "kindNamespace" | "declaration" | "split" | "start"

const DECLARATION_KINDS = [
    ts.SyntaxKind.FunctionDeclaration, ts.SyntaxKind.EnumDeclaration, ts.SyntaxKind.InterfaceDeclaration,
    ts.SyntaxKind.TypeAliasDeclaration, ts.SyntaxKind.ClassDeclaration,
]
const MODULE_SYNTAX_KINDS = [
    ts.SyntaxKind.ImportDeclaration, ts.SyntaxKind.ImportEqualsDeclaration,
    ts.SyntaxKind.ExportDeclaration, ts.SyntaxKind.ExportAssignment,
]

export class StatementClassifier {
    static classify(source: ts.SourceFile, namespaceName: string, origin: string): ClassificationOutcome {
        const refusal = StatementClassifier.buildSyntaxRefusal(source, origin) ?? source.statements
            .map(statement => StatementClassifier.buildRefusal(statement, source, namespaceName, origin))
            .find(refused => refused !== null)
        return refusal ?? StatementClassifier.buildClassified([...source.statements])
    }

    // null when the parser reports no syntax error
    private static buildSyntaxRefusal(source: ts.SourceFile, origin: string): WrapRefused | null {
        const { diagnostics } = ts.transpileModule(source.text, { reportDiagnostics: true, compilerOptions: { noLib: true } })
        const error = diagnostics?.find(diagnostic => diagnostic.start !== undefined)
        if (!error) {
            return null
        }
        const line = source.getLineAndCharacterOfPosition(error.start!).line + 1
        return new WrapRefused(origin, line, `syntax error: ${ts.flattenDiagnosticMessageText(error.messageText, " ")}`)
    }

    // null when the statement can be wrapped
    private static buildRefusal(statement: ts.Statement, source: ts.SourceFile, namespaceName: string, origin: string): WrapRefused | null {
        const reason = StatementClassifier.findRefusalReason(statement, namespaceName)
        const line = source.getLineAndCharacterOfPosition(statement.getStart()).line + 1
        return reason ? new WrapRefused(origin, line, reason) : null
    }

    private static buildClassified(statements: ts.Statement[]): StatementsClassified {
        const destinations = statements.map(statement => StatementClassifier.findDestination(statement))
        const pick = (wanted: Destination[]) => statements.filter((_, index) => wanted.includes(destinations[index]))
        const splitVariables = pick(["split"]).flatMap(statement => [...(statement as ts.VariableStatement).declarationList.declarations])
        return new StatementsClassified(pick(["kindNamespace"]), pick(["declaration"]), splitVariables, pick(["split", "start"]))
    }

    private static findDestination(statement: ts.Statement): Destination {
        if (KindNamespaceRenamer.isKindNamespace(statement)) {
            return "kindNamespace"
        }
        if (DECLARATION_KINDS.includes(statement.kind)) {
            return "declaration"
        }
        if (ts.isVariableStatement(statement)) {
            return StatementClassifier.isKeptVariable(statement) ? "declaration" : "split"
        }
        return "start"
    }

    private static isKeptVariable(statement: ts.VariableStatement): boolean {
        const declarations = statement.declarationList.declarations
        const isConst = (statement.declarationList.flags & ts.NodeFlags.Const) !== 0
        const allLiteral = declarations.every(declaration => !!declaration.initializer && LiteralExpressions.isLiteral(declaration.initializer))
        return (isConst && allLiteral) || declarations.every(declaration => !declaration.initializer)
    }

    // null when the statement can be wrapped
    private static findRefusalReason(statement: ts.Statement, namespaceName: string): string | null {
        if (ts.isModuleDeclaration(statement) && !KindNamespaceRenamer.isKindNamespace(statement)) {
            return `namespace ${statement.name.text} is not a kind namespace`
        }
        if (MODULE_SYNTAX_KINDS.includes(statement.kind) || StatementClassifier.hasExportOrDeclare(statement)) {
            return "import, export and declare are not supported at the top level"
        }
        if (ts.isVariableStatement(statement) && statement.declarationList.declarations.some(declaration => !ts.isIdentifier(declaration.name))) {
            return "destructuring declarations are not supported"
        }
        const clash = StatementClassifier.getDeclaredNames(statement).find(name => name === "start" || name === namespaceName)
        return clash ? `the top-level name ${clash} clashes with the game's namespace or its start()` : null
    }

    private static hasExportOrDeclare(statement: ts.Statement): boolean {
        const modifiers = ts.canHaveModifiers(statement) ? ts.getModifiers(statement) ?? [] : []
        return modifiers.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword || modifier.kind === ts.SyntaxKind.DeclareKeyword)
    }

    private static getDeclaredNames(statement: ts.Statement): string[] {
        if (ts.isVariableStatement(statement)) {
            return statement.declarationList.declarations.map(declaration => declaration.name.getText())
        }
        const name = (statement as ts.Statement & { name?: ts.Node }).name
        return name && ts.isIdentifier(name) ? [name.text] : []
    }
}
