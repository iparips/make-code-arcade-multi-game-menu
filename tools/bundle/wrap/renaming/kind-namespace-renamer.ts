import ts from "typescript"
import { SourceEdit } from "./source-edit"

// A kind namespace holds only `export const X = N.create()`, as namespace SpriteKind does.
export class KindNamespaceRenamer {
    static rewrite(source: ts.SourceFile, prefix: string): SourceEdit[] {
        const membersByNamespace = KindNamespaceRenamer.findKindMembers(source)
        const edits: SourceEdit[] = []
        const visit = (node: ts.Node): void => {
            const member = KindNamespaceRenamer.findRenamedMember(node, membersByNamespace)
            if (member) {
                edits.push(new SourceEdit(member.getStart(), member.getEnd(), prefix + member.text))
            }
            ts.forEachChild(node, visit)
        }
        visit(source)
        return edits
    }

    static isKindNamespace(statement: ts.Statement): statement is ts.ModuleDeclaration {
        if (!ts.isModuleDeclaration(statement) || !statement.body || !ts.isModuleBlock(statement.body)) {
            return false
        }
        const namespaceName = statement.name.text
        return statement.body.statements.every(member => KindNamespaceRenamer.isKindMember(member, namespaceName))
    }

    private static isKindMember(member: ts.Statement, namespaceName: string): boolean {
        if (!ts.isVariableStatement(member) || !KindNamespaceRenamer.isExportedConst(member)) {
            return false
        }
        return member.declarationList.declarations.every(declaration =>
            ts.isIdentifier(declaration.name) && KindNamespaceRenamer.isCreateCall(declaration.initializer, namespaceName))
    }

    private static isExportedConst(statement: ts.VariableStatement): boolean {
        const exported = statement.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword) ?? false
        return exported && (statement.declarationList.flags & ts.NodeFlags.Const) !== 0
    }

    private static isCreateCall(initializer: ts.Expression | undefined, namespaceName: string): boolean {
        return !!initializer && ts.isCallExpression(initializer)
            && initializer.arguments.length === 0
            && ts.isPropertyAccessExpression(initializer.expression)
            && initializer.expression.name.text === "create"
            && ts.isIdentifier(initializer.expression.expression)
            && initializer.expression.expression.text === namespaceName
    }

    private static findKindMembers(source: ts.SourceFile): Map<string, Set<string>> {
        const membersByNamespace = new Map<string, Set<string>>()
        source.statements.filter(KindNamespaceRenamer.isKindNamespace).forEach(namespace => {
            const members = membersByNamespace.get(namespace.name.text) ?? new Set<string>()
            KindNamespaceRenamer.getMemberNames(namespace).forEach(name => members.add(name))
            membersByNamespace.set(namespace.name.text, members)
        })
        return membersByNamespace
    }

    private static getMemberNames(namespace: ts.ModuleDeclaration): string[] {
        const block = namespace.body as ts.ModuleBlock
        return block.statements.flatMap(member => (member as ts.VariableStatement).declarationList.declarations
            .map(declaration => (declaration.name as ts.Identifier).text))
    }

    // the identifier to prefix: a kind member's declared name, or the name in Namespace.Member
    private static findRenamedMember(node: ts.Node, membersByNamespace: Map<string, Set<string>>): ts.Identifier | null {
        if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression) && ts.isIdentifier(node.name)) {
            return membersByNamespace.get(node.expression.text)?.has(node.name.text) ? node.name : null
        }
        if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && KindNamespaceRenamer.isInKindNamespace(node)) {
            return node.name
        }
        return null
    }

    private static isInKindNamespace(declaration: ts.VariableDeclaration): boolean {
        const namespace = declaration.parent?.parent?.parent?.parent
        return !!namespace && ts.isModuleDeclaration(namespace) && ts.isSourceFile(namespace.parent)
            && KindNamespaceRenamer.isKindNamespace(namespace)
    }
}
