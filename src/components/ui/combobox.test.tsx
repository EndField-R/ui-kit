import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"

import { Combobox } from "@/components/ui/combobox"

const ITEMS = [
  { value: "gpt-5", label: "gpt-5" },
  { value: "claude-opus-4", label: "claude-opus-4" },
  { value: "gemini-3-pro", label: "gemini-3-pro" },
]

function ComboboxHarness({
  items = ITEMS,
  onChangeSpy,
}: {
  items?: Parameters<typeof Combobox>[0]["items"]
  onChangeSpy?: (value: string) => void
}) {
  const [value, setValue] = useState("")
  return (
    <Combobox
      value={value}
      items={items}
      onChange={(next) => {
        setValue(next)
        onChangeSpy?.(next)
      }}
      placeholder="选择模型"
    />
  )
}

describe("Combobox 键盘行为", () => {
  it("输入过滤后 ArrowDown + Enter 选中匹配项", async () => {
    const user = userEvent.setup()
    const onChangeSpy = vi.fn()
    render(<ComboboxHarness onChangeSpy={onChangeSpy} />)

    const input = screen.getByRole("combobox")
    await user.type(input, "gemini")
    await user.type(input, "{ArrowDown}")
    await user.type(input, "{Enter}")

    expect(onChangeSpy).toHaveBeenLastCalledWith("gemini-3-pro")
  })

  it("ArrowDown 循环导航并高亮 aria-activedescendant", async () => {
    const user = userEvent.setup()
    render(<ComboboxHarness />)
    const input = screen.getByRole("combobox")
    await user.click(input)
    await user.type(input, "{ArrowDown}")
    expect(input.getAttribute("aria-activedescendant")).toMatch(/option-1$/)
    await user.type(input, "{ArrowDown}")
    expect(input.getAttribute("aria-activedescendant")).toMatch(/option-2$/)
    await user.type(input, "{ArrowDown}")
    // 3 项循环回到 0
    expect(input.getAttribute("aria-activedescendant")).toMatch(/option-0$/)
  })

  it("Escape 关闭列表", async () => {
    const user = userEvent.setup()
    render(<ComboboxHarness />)
    const input = screen.getByRole("combobox")
    await user.click(input)
    expect(screen.getByRole("listbox")).toBeInTheDocument()
    await user.type(input, "{Escape}")
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
  })

  it("空选项集合不弹列表", async () => {
    const user = userEvent.setup()
    render(<ComboboxHarness items={[]} />)
    const input = screen.getByRole("combobox")
    await user.click(input)
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument()
  })
})
