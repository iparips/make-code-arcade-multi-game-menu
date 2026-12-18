export type FlashFitOutcome = FitsInFlash | TooBigForFlash

export class FitsInFlash {
    readonly kind = "fits" as const
    constructor(readonly usedBytes: number, readonly freeBytes: number) {}
}

export class TooBigForFlash {
    readonly kind = "too-big" as const
    constructor(readonly usedBytes: number, readonly overBytes: number) {}
}

const BLOCK_SIZE = 512
const MAGIC_START_0 = 0x0a324655
const MAGIC_START_1 = 0x9e5d5157
const MAGIC_END = 0x0ab16f30
const NOT_MAIN_FLASH = 0x00000001

export class FlashSizeChecker {
    static readonly SETTINGS_START = 0x78000 // 512 KB less the 32 KB settings store
    static readonly BOOTLOADER_END = 0x4000

    static check(uf2: Buffer): FlashFitOutcome {
        const end = FlashSizeChecker.findImageEnd(uf2)
        const usedBytes = end - FlashSizeChecker.BOOTLOADER_END
        if (end <= FlashSizeChecker.SETTINGS_START) {
            return new FitsInFlash(usedBytes, FlashSizeChecker.SETTINGS_START - end)
        }
        return new TooBigForFlash(usedBytes, end - FlashSizeChecker.SETTINGS_START)
    }

    private static findImageEnd(uf2: Buffer): number {
        const blockCount = uf2.length / BLOCK_SIZE
        return Array.from({ length: blockCount }, (_, index) => FlashSizeChecker.findBlockEnd(uf2, index))
            .reduce((end, blockEnd) => Math.max(end, blockEnd), 0)
    }

    private static findBlockEnd(uf2: Buffer, index: number): number {
        const block = uf2.subarray(index * BLOCK_SIZE, (index + 1) * BLOCK_SIZE)
        if (!FlashSizeChecker.hasMagicNumbers(block)) {
            throw new Error(`UF2 block ${index} has a bad magic number`)
        }
        if (block.readUInt32LE(8) & NOT_MAIN_FLASH) {
            return 0
        }
        return block.readUInt32LE(12) + block.readUInt32LE(16)
    }

    private static hasMagicNumbers(block: Buffer): boolean {
        return block.readUInt32LE(0) === MAGIC_START_0
            && block.readUInt32LE(4) === MAGIC_START_1
            && block.readUInt32LE(BLOCK_SIZE - 4) === MAGIC_END
    }
}
