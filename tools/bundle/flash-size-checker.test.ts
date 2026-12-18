import { describe, expect, it } from "vitest"
import { FitsInFlash, FlashSizeChecker, TooBigForFlash } from "./flash-size-checker"

const NOT_MAIN_FLASH = 0x00000001

function aBlock(address: number, payloadSize: number, flags = 0, magicStart0 = 0x0a324655): Buffer {
    const block = Buffer.alloc(512)
    block.writeUInt32LE(magicStart0, 0)
    block.writeUInt32LE(0x9e5d5157, 4)
    block.writeUInt32LE(flags, 8)
    block.writeUInt32LE(address, 12)
    block.writeUInt32LE(payloadSize, 16)
    block.writeUInt32LE(0x0ab16f30, 508)
    return block
}

describe("FlashSizeChecker", () => {
    describe("check", () => {
        it("fits with the bytes used and free when blocks end at 0x59600", () => {
            const uf2 = Buffer.concat([aBlock(0x4000, 256), aBlock(0x59500, 256)])

            expect(FlashSizeChecker.check(uf2)).toEqual(new FitsInFlash(349_696, 125_440))
        })

        it("fits with nothing free when blocks end exactly at 0x78000", () => {
            const uf2 = Buffer.concat([aBlock(0x77f00, 256)])

            expect(FlashSizeChecker.check(uf2)).toEqual(new FitsInFlash(0x74000, 0))
        })

        it("is too big by the excess when a block ends inside the settings store", () => {
            const uf2 = Buffer.concat([aBlock(0x4000, 256), aBlock(0x78000, 256)])

            expect(FlashSizeChecker.check(uf2)).toEqual(new TooBigForFlash(0x74100, 256))
        })

        it("ignores a not-main-flash block past 0x78000", () => {
            const uf2 = Buffer.concat([aBlock(0x59500, 256), aBlock(0x7a000, 256, NOT_MAIN_FLASH)])

            expect(FlashSizeChecker.check(uf2)).toEqual(new FitsInFlash(349_696, 125_440))
        })

        it("throws naming the block index when a block has a bad magic number", () => {
            const uf2 = Buffer.concat([aBlock(0x4000, 256), aBlock(0x4100, 256, 0, 0xdeadbeef)])

            expect(() => FlashSizeChecker.check(uf2)).toThrow("UF2 block 1 has a bad magic number")
        })
    })
})
