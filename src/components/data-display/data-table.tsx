import { useLayoutEffect, useState, useRef, type ReactNode } from "react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"

export type DataTableColumn<Row> = {
  key: string
  header: ReactNode
  className?: string
  align?: "left" | "right"
  grow?: number
  /** 返回空时渲染占位符，避免单元格塌陷。 */
  render: (row: Row, index: number) => ReactNode
}

/**
 * 统一数据表（方案 Phase 6）：列表页不再自行拼 grid 行。
 * 工具栏、分页由使用方通过 children 传入。
 */
export function DataTable<Row>({
  columns,
  rows,
  rowKey,
  onRowClick,
  empty,
  className,
  tableClassName,
  tableContainerClassName,
  rowAriaLabel,
  columnSizing,
}: {
  columns: DataTableColumn<Row>[]
  rows: Row[]
  rowKey: (row: Row, index: number) => string
  onRowClick?: (row: Row, index: number) => void
  empty?: ReactNode
  className?: string
  tableClassName?: string
  tableContainerClassName?: string
  rowAriaLabel?: (row: Row, index: number) => string
  columnSizing?: {
    widths: Record<string, number>
    limits: Record<string, { min: number; max: number; defaultWidth: number }>
    onResize: (key: string, width: number) => void
  }
}) {
  const drag = useRef<{ key: string; startX: number; width: number } | null>(null)
  const resize = (key: string, width: number) => {
    const limit = columnSizing?.limits[key]
    if (limit) columnSizing?.onResize(key, Math.round(Math.min(limit.max, Math.max(limit.min, width))))
  }
  const container = useRef<HTMLDivElement>(null)
  const [available, setAvailable] = useState(0)
  const sized = Boolean(columnSizing)
  useLayoutEffect(() => {
    const element = container.current
    if (!element || !sized) return
    const measure = () => setAvailable(element.clientWidth)
    measure()
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure)
      return () => window.removeEventListener("resize", measure)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [sized])

  const widths = { ...columnSizing?.widths }
  const preferred = columns.reduce((sum, col) => sum + (widths[col.key] ?? 0), 0)
  const totalWidth = Math.max(preferred, available)
  if (columnSizing && available > preferred) {
    // 显式调整过的列保留像素宽度，剩余空间优先分给文本列。
    const automatic = columns.filter(col => col.grow && widths[col.key] === columnSizing.limits[col.key]?.defaultWidth)
    const flexible = automatic.length ? automatic : columns.filter(col => col.grow)
    const weight = flexible.reduce((sum, col) => sum + (col.grow ?? 1), 0)
    for (const col of flexible) widths[col.key] += (available - preferred) * (col.grow ?? 1) / weight
  }
  return (
    <div ref={container} className={cn("min-h-0 w-full", className)}>
      <Table
        className={tableClassName}
        style={columnSizing ? { width: totalWidth } : undefined}
        containerClassName={cn("overscroll-contain", tableContainerClassName)}
      >
        {columnSizing && <colgroup>{columns.map((column) => <col key={column.key} style={{ width: widths[column.key] }} />)}</colgroup>}
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead
                key={column.key}
                className={cn(
                  column.align === "right" && "text-right",
                  columnSizing?.limits[column.key] && "relative",
                  column.className
                )}
              >
                {column.header}
                {columnSizing?.limits[column.key] && (
                  <span
                    role="separator"
                    aria-orientation="vertical"
                    aria-label={`调整${String(column.header)}列宽`}
                    aria-valuemin={columnSizing.limits[column.key].min}
                    aria-valuemax={columnSizing.limits[column.key].max}
                    aria-valuenow={Math.round(widths[column.key])}
                    tabIndex={0}
                    className="absolute inset-y-0 right-0 z-20 w-3 cursor-col-resize touch-none outline-none hover:bg-primary/15 focus-visible:bg-primary/25"
                    onPointerDown={(event) => {
                      if (event.button !== 0) return
                      event.preventDefault()
                      event.stopPropagation()
                      drag.current = { key: column.key, startX: event.clientX, width: widths[column.key] }
                      event.currentTarget.setPointerCapture(event.pointerId)
                    }}
                    onPointerMove={(event) => {
                      if (drag.current?.key === column.key) resize(column.key, drag.current.width + event.clientX - drag.current.startX)
                    }}
                    onPointerUp={() => { drag.current = null }}
                    onPointerCancel={() => { drag.current = null }}
                    onLostPointerCapture={() => { drag.current = null }}
                    onDoubleClick={(event) => { event.stopPropagation(); resize(column.key, columnSizing.limits[column.key].defaultWidth) }}
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
                      event.preventDefault()
                      event.stopPropagation()
                      resize(column.key, widths[column.key] + (event.key === "ArrowRight" ? 10 : -10))
                    }}
                    title="拖动或使用左右方向键调整列宽；双击恢复默认"
                  />
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 && empty ? (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-32">
                {empty}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row, index) => {
              const key = rowKey(row, index)
              return (
                <TableRow
                  key={key}
                  className={cn(onRowClick && "group cursor-pointer")}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-label={rowAriaLabel?.(row, index)}
                  onClick={
                    onRowClick
                      ? (event) => {
                          if (
                            (event.target as HTMLElement).closest(
                              "button,a,input,select,textarea,[role=menuitem]"
                            )
                          )
                            return
                          onRowClick(row, index)
                        }
                      : undefined
                  }
                  onKeyDown={
                    onRowClick
                      ? (event) => {
                          if (
                            event.currentTarget !== event.target ||
                            (event.key !== "Enter" && event.key !== " ")
                          )
                            return
                          event.preventDefault()
                          onRowClick(row, index)
                        }
                      : undefined
                  }
                >
                  {columns.map((column) => (
                    <TableCell
                      key={column.key}
                      className={cn(
                        column.align === "right" && "text-right",
                        column.className
                      )}
                    >
                      {column.render(row, index) ?? "—"}
                    </TableCell>
                  ))}
                </TableRow>
              )
            })
          )}
        </TableBody>
      </Table>
    </div>
  )
}
