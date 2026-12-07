import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export type DescriptionItem = {
  term: string
  children: ReactNode
  /** 等宽展示：ID、路径、命令等技术值。 */
  mono?: boolean
  className?: string
}

/** 描述列表：任务/实体元数据的统一展示（方案 §5.4）。 */
export function DescriptionList({
  items,
  columns = 2,
  className,
}: {
  items: DescriptionItem[]
  columns?: 1 | 2 | 3
  className?: string
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-6 gap-y-4",
        columns === 1 && "grid-cols-1",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-3",
        className
      )}
    >
      {items.map((item) => (
        <div key={item.term} className={cn("min-w-0", item.className)}>
          <dt className="text-xs text-muted-foreground">{item.term}</dt>
          <dd
            className={cn(
              "mt-1 text-sm break-words",
              item.mono && "font-mono text-xs"
            )}
          >
            {item.children}
          </dd>
        </div>
      ))}
    </dl>
  )
}
