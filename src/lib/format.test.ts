import { describe, expect, it } from "vitest"

import { formatActiveSeconds, formatFileSize } from "./format"

describe("format helpers", () => {
  it("formats file sizes across B / KB / MiB", () => {
    expect(formatFileSize(512)).toBe("512 B")
    expect(formatFileSize(2048)).toBe("2.0 KB")
    expect(formatFileSize(2 * 1024 * 1024)).toBe("2.00 MiB")
  })

  it("formats active seconds cleanly", () => {
    expect(formatActiveSeconds(undefined)).toBe("—")
    expect(formatActiveSeconds(45)).toBe("45 秒")
    expect(formatActiveSeconds(125)).toBe("2 分 05 秒")
    expect(formatActiveSeconds(3660)).toBe("1 小时 1 分")
  })
})
