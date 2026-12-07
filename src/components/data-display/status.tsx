import { cn } from "@/lib/utils"
import {
  STATUS_TONE_DOT,
  STATUS_TONE_TEXT,
  unknownStatus,
  type StatusDefinition,
} from "@/lib/status-tone"

/**
 * 状态标识：语义色圆点 + 文字（用户确认的形态，非徽章/胶囊）。
 * 任务/会话/列表的状态展示统一用这个；语义色仍来自状态注册表。
 */
export function StatusBadge({
  definition,
  pulse,
  className,
}: {
  definition?: StatusDefinition
  pulse?: boolean
  className?: string
}) {
  const resolved = definition ?? unknownStatus
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap",
        STATUS_TONE_TEXT[resolved.tone],
        className
      )}
    >
      <StatusDot definition={resolved} pulse={pulse} />
      {resolved.label}
    </span>
  )
}

/** 圆形状态点：颜色只表达状态语义（方案 §5.3）。 */
export function StatusDot({
  definition,
  className,
  pulse,
}: {
  definition?: StatusDefinition
  className?: string
  pulse?: boolean
}) {
  const resolved = definition ?? unknownStatus
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-2 shrink-0 rounded-full",
        STATUS_TONE_DOT[resolved.tone],
        !resolved.terminal && pulse && "animate-pulse",
        className
      )}
    />
  )
}

/** 状态 = 状态点 + 文案。默认非 pill；确有徽章语义时传 variant="badge"。 */
export function Status({
  definition,
  className,
  pulse,
  variant = "plain",
}: {
  definition?: StatusDefinition
  className?: string
  pulse?: boolean
  variant?: "plain" | "badge"
}) {
  const resolved = definition ?? unknownStatus
  if (variant === "badge") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-current/25 px-2 py-0.5 text-xs font-medium whitespace-nowrap",
          STATUS_TONE_TEXT[resolved.tone],
          className
        )}
      >
        <StatusDot definition={resolved} pulse={pulse} />
        {resolved.label}
      </span>
    )
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap",
        STATUS_TONE_TEXT[resolved.tone],
        className
      )}
    >
      <StatusDot definition={resolved} pulse={pulse} />
      {resolved.label}
    </span>
  )
}
