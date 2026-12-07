import { useEffect } from "react"
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface TablePaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  pageSizeOptions?: number[]
  className?: string
  /** 窄容器（侧栏等）：单行紧凑布局，只保留下拉 + 统计 + 上下页 */
  compact?: boolean
}

function pageWindow(
  page: number,
  totalPages: number
): Array<number | "ellipsis-left" | "ellipsis-right"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const out: Array<number | "ellipsis-left" | "ellipsis-right"> = [1]
  if (page > 3) out.push("ellipsis-left")
  const lo = Math.max(2, page - 1)
  const hi = Math.min(totalPages - 1, page + 1)
  for (let i = lo; i <= hi; i += 1) out.push(i)
  if (page < totalPages - 2) out.push("ellipsis-right")
  out.push(totalPages)
  return out
}

export function TablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  className,
  compact = false,
}: TablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)

  // 外部传入越界页码时回调纠正（仅在越界时触发）。
  useEffect(() => {
    if (page !== safePage) onPageChange(safePage)
  }, [page, safePage, onPageChange])

  const sizeSelect = (
    <Select
      value={String(pageSize)}
      onValueChange={(value) => {
        const next = Number(value)
        if (Number.isFinite(next) && next > 0) onPageSizeChange(next)
      }}
    >
      <SelectTrigger
        size="sm"
        className="h-7 w-[4.5rem]"
        aria-label="每页条数"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {pageSizeOptions.map((size) => (
          <SelectItem key={size} value={String(size)}>
            {size}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )

  if (compact) {
    return (
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-muted-foreground",
          className
        )}
      >
        <span className="flex items-center gap-1.5 whitespace-nowrap">
          {sizeSelect}
          <span className="whitespace-nowrap tabular-nums">
            共 {total} 条
          </span>
        </span>
        <span className="flex items-center gap-0.5 whitespace-nowrap">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage <= 1}
            aria-label="上一页"
          >
            <ChevronLeft />
          </Button>
          <span className="min-w-12 text-center tabular-nums">
            {safePage} / {totalPages}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= totalPages}
            aria-label="下一页"
          >
            <ChevronRight />
          </Button>
        </span>
      </div>
    )
  }

  const from = total === 0 ? 0 : (safePage - 1) * pageSize + 1
  const to = Math.min(safePage * pageSize, total)

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-xs text-muted-foreground",
        className
      )}
    >
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        {sizeSelect}
        <span className="whitespace-nowrap">条/页</span>
        <span className="tabular-nums">
          {from}–{to} / 共 {total} 条
        </span>
      </span>
      {totalPages > 1 && (
        <span className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={() => onPageChange(safePage - 1)}
            disabled={safePage <= 1}
            aria-label="上一页"
          >
            <ChevronLeft />
          </Button>
          {pageWindow(safePage, totalPages).map((item) =>
            typeof item === "number" ? (
              <Button
                key={item}
                type="button"
                variant={item === safePage ? "outline" : "ghost"}
                size="icon-sm"
                className={cn(
                  "text-xs tabular-nums",
                  item === safePage && "font-medium text-foreground"
                )}
                onClick={() => onPageChange(item)}
                aria-current={item === safePage ? "page" : undefined}
              >
                {item}
              </Button>
            ) : (
              <span
                key={item}
                className="flex size-7 items-center justify-center text-muted-foreground"
                aria-hidden
              >
                <Ellipsis className="size-4" />
              </span>
            )
          )}
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={() => onPageChange(safePage + 1)}
            disabled={safePage >= totalPages}
            aria-label="下一页"
          >
            <ChevronRight />
          </Button>
        </span>
      )}
    </div>
  )
}
