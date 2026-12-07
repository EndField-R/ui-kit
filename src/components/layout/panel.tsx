import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * 面板（方案 §5.4）：一层边框、无阴影、圆角 8px、统一内边距。
 * 面板内部用 Section、分隔线与留白建立层级，不再嵌套同视觉级别的面板。
 */
export function Panel({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
  padded = true,
}: {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
  padded?: boolean
}) {
  return (
    <section
      className={cn(
        "rounded-lg border border-border/70 bg-card text-card-foreground",
        className
      )}
    >
      {(title || actions || description) && (
        <header className="flex items-start justify-between gap-3 border-b border-border/60 px-6 py-4">
          <div className="min-w-0">
            {title && (
              <h2 className="text-sm leading-6 font-medium">{title}</h2>
            )}
            {description && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn(padded && "p-6", bodyClassName)}>{children}</div>
    </section>
  )
}

/** 面板内的分区：标题 + 分隔线 + 内容，不引入第二层边框。 */
export function Section({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn("border-t py-4 first:border-t-0 first:pt-0", className)}>
      {(title || actions || description) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h3 className="text-xs font-medium tracking-wide text-muted-foreground">
                {title}
              </h3>
            )}
            {description && (
              <p className="mt-0.5 text-xs text-muted-foreground/80">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  )
}
