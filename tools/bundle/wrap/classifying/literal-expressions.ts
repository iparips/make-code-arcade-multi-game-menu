import ts from "typescript"

const LITERAL_TAGS = ["img", "hex"]

// A literal: number, string, boolean, null, undefined, a negative number, a template with no
// substitutions, an img or hex template, or an array of literals.
export class LiteralExpressions {
    static isLiteral(expression: ts.Expression): boolean {
        if (ts.isArrayLiteralExpression(expression)) {
            return expression.elements.every(element => LiteralExpressions.isLiteral(element))
        }
        if (ts.isTaggedTemplateExpression(expression)) {
            return LITERAL_TAGS.includes(expression.tag.getText()) && ts.isNoSubstitutionTemplateLiteral(expression.template)
        }
        return LiteralExpressions.isSimpleLiteral(expression)
    }

    private static isSimpleLiteral(expression: ts.Expression): boolean {
        return ts.isNumericLiteral(expression)
            || ts.isStringLiteral(expression)
            || ts.isNoSubstitutionTemplateLiteral(expression)
            || expression.kind === ts.SyntaxKind.TrueKeyword
            || expression.kind === ts.SyntaxKind.FalseKeyword
            || expression.kind === ts.SyntaxKind.NullKeyword
            || (ts.isIdentifier(expression) && expression.text === "undefined")
            || LiteralExpressions.isNegativeNumber(expression)
    }

    private static isNegativeNumber(expression: ts.Expression): boolean {
        return ts.isPrefixUnaryExpression(expression)
            && expression.operator === ts.SyntaxKind.MinusToken
            && ts.isNumericLiteral(expression.operand)
    }
}
