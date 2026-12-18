import ts from "typescript"
import { TypesResolved } from "./types-resolved"
import { WrapRefused } from "./wrap-refused"

export type TypeResolution = TypesResolved | WrapRefused

const GAME_FILE = "game.ts"
const ASSET_FILE = "assets.g.ts"
const TYPE_FORMAT = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseFullyQualifiedType
const COMPILER_OPTIONS: ts.CompilerOptions = { noLib: true, target: ts.ScriptTarget.ES2015, noEmit: true }

export class HoistedTypeResolver {
    constructor(private readonly libraryFiles: Map<string, string>) {}

    resolve(sourceText: string, assetCode: string, variables: string[], origin: string): TypeResolution {
        const program = this.buildProgram(sourceText, assetCode)
        const checker = program.getTypeChecker()
        const declarations = HoistedTypeResolver.findDeclarations(program.getSourceFile(GAME_FILE)!, variables)
        const typeByName = new Map<string, string>()
        for (const declaration of declarations) {
            const typed = HoistedTypeResolver.findTypeName(checker, declaration)
            if (typed instanceof WrapRefused) {
                return new WrapRefused(origin, typed.line, typed.reason)
            }
            typeByName.set(declaration.name.getText(), typed)
        }
        return new TypesResolved(typeByName)
    }

    private buildProgram(sourceText: string, assetCode: string): ts.Program {
        const files = new Map(this.libraryFiles)
        files.set(GAME_FILE, sourceText)
        files.set(ASSET_FILE, assetCode)
        const host: ts.CompilerHost = {
            ...ts.createCompilerHost(COMPILER_OPTIONS),
            fileExists: name => files.has(name),
            readFile: name => files.get(name),
            getSourceFile: (name, target) => files.has(name) ? ts.createSourceFile(name, files.get(name)!, target, true) : undefined,
        }
        return ts.createProgram([...files.keys()], COMPILER_OPTIONS, host)
    }

    private static findDeclarations(source: ts.SourceFile, variables: string[]): ts.VariableDeclaration[] {
        return source.statements
            .filter(ts.isVariableStatement)
            .flatMap(statement => [...statement.declarationList.declarations])
            .filter(declaration => variables.includes(declaration.name.getText()))
    }

    // a WrapRefused, with no origin yet, when Static TypeScript cannot spell the type
    private static findTypeName(checker: ts.TypeChecker, declaration: ts.VariableDeclaration): string | WrapRefused {
        if (declaration.type) {
            return declaration.type.getText()
        }
        const type = checker.getBaseTypeOfLiteralType(checker.getTypeAtLocation(declaration.name))
        const reason = HoistedTypeResolver.findUnspellableReason(type, declaration.name.getText())
        const line = declaration.getSourceFile().getLineAndCharacterOfPosition(declaration.getStart()).line + 1
        return reason ? new WrapRefused("", line, reason) : checker.typeToString(type, undefined, TYPE_FORMAT)
    }

    // null when the type can be written out
    private static findUnspellableReason(type: ts.Type, name: string): string | null {
        if (type.flags & ts.TypeFlags.Any) {
            return `the checker types ${name} as any`
        }
        const isAnonymousObject = (type.flags & ts.TypeFlags.Object) !== 0
            && ((type as ts.ObjectType).objectFlags & ts.ObjectFlags.Anonymous) !== 0
            && type.getCallSignatures().length === 0
        return isAnonymousObject ? `the checker types ${name} as an anonymous object type` : null
    }
}
