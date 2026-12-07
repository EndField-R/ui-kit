import { describe, expect, it } from "vitest"

import {
  STATUS_TONE_CSS,
  STATUS_TONE_DOT,
  STATUS_TONE_TEXT,
  resolveStatus,
  unknownStatus,
  type StatusDefinition,
} from "./status-tone"

describe("status-tone", () => {
  const family: Record<string, StatusDefinition> = {
    running: { label: "运行中", tone: "running", terminal: false },
    completed: { label: "已完成", tone: "success", terminal: true },
    error: { label: "失败", tone: "danger", terminal: true },
    canceled: { label: "已取消", tone: "muted", terminal: true },
  }

  it("resolves known states and legacy aliases", () => {
    expect(resolveStatus(family, "running").label).toBe("运行中")
    expect(resolveStatus(family, "done").label).toBe("已完成")
    expect(resolveStatus(family, "failed").label).toBe("失败")
    expect(resolveStatus(family, "cancelled").label).toBe("已取消")
  })

  it("falls back safely for empty or unknown states", () => {
    expect(resolveStatus(family, undefined)).toEqual(unknownStatus)
    expect(resolveStatus(family, "custom-state")).toEqual({
      ...unknownStatus,
      label: "custom-state",
    })
  })

  it("provides complete class and css variable mappings for all 6 tones", () => {
    const tones = ["running", "success", "warning", "danger", "muted", "info"] as const
    for (const tone of tones) {
      expect(STATUS_TONE_DOT[tone]).toBeTruthy()
      expect(STATUS_TONE_TEXT[tone]).toBeTruthy()
      expect(STATUS_TONE_CSS[tone]).toMatch(/^var\(--color-/)
    }
  })
})
