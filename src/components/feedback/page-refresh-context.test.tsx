import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import {
  PageRefreshProvider,
  usePageRefresh,
  usePageRefreshController,
} from "@/components/feedback/page-refresh-context"

function Registration({ handler }: { handler: () => void }) {
  usePageRefresh(handler, "刷新测试页面")
  return null
}

function Trigger() {
  const registration = usePageRefreshController()
  return registration ? (
    <button type="button" onClick={() => registration.run()}>
      {registration.label}
    </button>
  ) : (
    <span>未注册</span>
  )
}

describe("PageRefreshProvider", () => {
  it("调用当前页面的最新刷新函数，并在页面卸载后清理", () => {
    const first = vi.fn()
    const latest = vi.fn()
    const view = render(
      <PageRefreshProvider>
        <Registration handler={first} />
        <Trigger />
      </PageRefreshProvider>
    )

    fireEvent.click(screen.getByRole("button", { name: "刷新测试页面" }))
    expect(first).toHaveBeenCalledOnce()

    view.rerender(
      <PageRefreshProvider>
        <Registration handler={latest} />
        <Trigger />
      </PageRefreshProvider>
    )
    fireEvent.click(screen.getByRole("button", { name: "刷新测试页面" }))
    expect(latest).toHaveBeenCalledOnce()

    view.rerender(
      <PageRefreshProvider>
        <Trigger />
      </PageRefreshProvider>
    )
    expect(screen.getByText("未注册")).toBeInTheDocument()
  })
})
