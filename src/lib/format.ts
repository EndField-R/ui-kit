// 时间与耗时格式化的唯一实现（方案 Phase 7）：此前分散在约 9 处的本地副本一律改为从这里导入。

/** 日期时间（YYYY/MM/DD HH:mm:ss）；非法值原样返回。 */
export function formatDateTime(value?: string | number | Date) {
  if (value === undefined || value === null || value === "") return "—"
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleString("zh-CN", { hour12: false })
}

/** 仅时间（HH:mm:ss），用于“更新于”等行内提示。 */
export function formatClock(value?: number | string | Date) {
  if (value === undefined || value === null || value === "") return ""
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleTimeString("zh-CN", { hour12: false })
}

/** 旧版服务未返回累计值时显示缺省标记。 */
export function formatActiveSeconds(seconds?: number): string {
  if (seconds === undefined || !Number.isSafeInteger(seconds) || seconds < 0) return "—"
  if (seconds < 60) return `${seconds} 秒`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} 分 ${String(seconds % 60).padStart(2, "0")} 秒`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} 小时 ${minutes % 60} 分`
  return `${Math.floor(hours / 24)} 天 ${hours % 24} 小时`
}

/** 字节数格式化为可读文件大小（B / KB / MiB）。 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MiB`
}
