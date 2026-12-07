/**
 * 通用状态语义注册表底座：统一管理 6 档语义色、状态点类名、文字类名与 CSS 变量。
 * 各业务项目（如 RedInfra、OMV）只需基于 StatusDefinition 登记自身实体状态，无需重复定义颜色。
 */

export type StatusTone =
  | "running"
  | "success"
  | "warning"
  | "danger"
  | "muted"
  | "info"

export type StatusDefinition = {
  label: string
  tone: StatusTone
  terminal: boolean
}

export const unknownStatus: StatusDefinition = {
  label: "未知",
  tone: "muted",
  terminal: false,
}

export function resolveStatus(
  family: Record<string, StatusDefinition>,
  state: string | null | undefined
): StatusDefinition {
  if (!state) return unknownStatus
  if (family[state]) return family[state]
  if (state === "done" && family.completed) return family.completed
  if (state === "failed" && family.error) return family.error
  if (state === "cancelled" && family.canceled) return family.canceled
  return { ...unknownStatus, label: state }
}

/** 语义色 → 圆形状态点类名。 */
export const STATUS_TONE_DOT: Record<StatusTone, string> = {
  running: "bg-sky-ink",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  muted: "bg-muted-foreground",
  info: "bg-sky-ink",
}

/** 语义色 → 状态文字类名。 */
export const STATUS_TONE_TEXT: Record<StatusTone, string> = {
  running: "text-sky-ink",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  muted: "text-muted-foreground",
  info: "text-sky-ink",
}

/** 语义色 → CSS 变量（供图表、SVG、图例消费，自动跟随 Light/Dark 切换）。 */
export const STATUS_TONE_CSS: Record<StatusTone, string> = {
  running: "var(--color-sky-ink)",
  success: "var(--color-success)",
  warning: "var(--color-warning)",
  danger: "var(--color-destructive)",
  muted: "var(--color-muted-foreground)",
  info: "var(--color-sky-ink)",
}
