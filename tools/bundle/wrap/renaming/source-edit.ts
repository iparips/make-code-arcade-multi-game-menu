export class SourceEdit {
    constructor(readonly start: number, readonly end: number, readonly text: string) {}

    static applyAll(text: string, edits: SourceEdit[]): string {
        const ordered = [...edits].sort((a, b) => a.start - b.start)
        SourceEdit.checkNoOverlap(ordered)
        return ordered.reduceRight((result, edit) => result.slice(0, edit.start) + edit.text + result.slice(edit.end), text)
    }

    private static checkNoOverlap(ordered: SourceEdit[]): void {
        ordered.slice(1).forEach((edit, index) => {
            const previous = ordered[index]
            if (edit.start < previous.end) {
                throw new Error(`edits at ${previous.start}-${previous.end} and ${edit.start}-${edit.end} overlap`)
            }
        })
    }
}
