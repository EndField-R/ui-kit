import {
  AlertCircle,
  CheckCircle2,
  FileArchive,
  FileAudio,
  FileCode2,
  FileIcon,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Loader2,
  RefreshCw,
  RotateCcw,
  UploadCloud,
  X,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useCallback, useId, useRef, useState, type ReactNode } from "react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { formatFileSize } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * BeUI 风格的拖拽上传与文件队列组件（参考 beui.dev/components/blocks/file-upload/upload-queue）：
 * - 支持 default（横向紧凑行）与 centered（居中大拖拽区）两种 dropzone 形态；
 * - 每个队列项按文件扩展名/MIME 展示圆形类型徽章、元信息、动态状态图标、平滑进度条与圆形 Tooltip 操作按钮；
 * - 通过 renderItemBody 扩展槽位兼容「用途说明」等业务表单项，不绑定预上传逻辑。
 */

export type FileUploadStatus = "queued" | "uploading" | "success" | "error"
export type FileUploadVariant = "default" | "centered"

export type FileUploadQueueItem = {
  id: string
  name: string
  size: number
  type?: string
  status?: FileUploadStatus
  /** 0..100；uploading 且未提供具体百分比时展示轻柔的不确定加载态 */
  progress?: number
  error?: string
  /** 附加元信息标签（例如“独立资源”或序号） */
  badge?: string
  file?: File
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const
const ROW_TRANSITION = { duration: 0.22, ease: EASE_OUT } as const
const FAST_TRANSITION = { duration: 0.16, ease: EASE_OUT } as const

const STATUS_TONE: Record<FileUploadStatus, string> = {
  queued: "text-muted-foreground",
  uploading: "text-foreground",
  success: "text-success",
  error: "text-destructive",
}

const STATUS_LABEL: Record<FileUploadStatus, string> = {
  queued: "待提交",
  uploading: "正在上传",
  success: "已就绪",
  error: "校验未通过",
}

function getFileKindLabel(item: Pick<FileUploadQueueItem, "name" | "type">): string {
  const lower = item.name.trim().toLowerCase()
  if (lower.endsWith(".tar.gz")) return "TAR.GZ"
  const extension = item.name.includes(".")
    ? item.name.split(".").pop()
    : undefined
  if (extension) return extension.toUpperCase()
  if (item.type) return item.type.split("/").pop()?.toUpperCase() || "FILE"
  return "FILE"
}

function getFileTypeIcon(item: Pick<FileUploadQueueItem, "name" | "type">) {
  const lower = item.name.trim().toLowerCase()
  const extension = lower.includes(".") ? lower.split(".").pop() : undefined
  const type = (item.type ?? "").toLowerCase()

  if (
    type.startsWith("image/") ||
    ["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(extension ?? "")
  ) {
    return FileImage
  }
  if (type.startsWith("video/")) return FileVideo
  if (type.startsWith("audio/")) return FileAudio
  if (
    lower.endsWith(".tar.gz") ||
    type.includes("zip") ||
    type.includes("compressed") ||
    type.includes("gzip") ||
    ["zip", "rar", "7z", "tar", "gz", "tgz"].includes(extension ?? "")
  ) {
    return FileArchive
  }
  if (
    type.includes("spreadsheet") ||
    type.includes("excel") ||
    ["csv", "xls", "xlsx"].includes(extension ?? "")
  ) {
    return FileSpreadsheet
  }
  if (
    ["json", "xml", "yaml", "yml", "html", "css", "js", "ts", "tsx", "jsx"].includes(
      extension ?? ""
    )
  ) {
    return FileCode2
  }
  if (
    type.includes("pdf") ||
    type.startsWith("text/") ||
    ["pdf", "doc", "docx", "md", "txt"].includes(extension ?? "")
  ) {
    return FileText
  }
  return FileIcon
}

function StatusIcon({
  status,
  reduce,
}: {
  status: FileUploadStatus
  reduce: boolean
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={status}
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -3 }}
        transition={FAST_TRANSITION}
        className={cn(
          "grid size-6 shrink-0 place-items-center",
          STATUS_TONE[status]
        )}
      >
        {status === "success" ? (
          <CheckCircle2 className="size-4" />
        ) : status === "error" ? (
          <AlertCircle className="size-4" />
        ) : status === "uploading" ? (
          <Loader2
            className={cn("size-4 animate-spin", reduce && "animate-none")}
          />
        ) : (
          <FileIcon className="size-3.5" />
        )}
        <span className="sr-only">{STATUS_LABEL[status]}</span>
      </motion.span>
    </AnimatePresence>
  )
}

function QueueIconButton({
  label,
  onClick,
  disabled,
  destructive,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  destructive?: boolean
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            aria-label={label}
            className={cn(
              "grid size-7 place-items-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground active:scale-95 disabled:pointer-events-none disabled:opacity-45",
              destructive && "hover:bg-destructive/10 hover:text-destructive"
            )}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  )
}

export function FileUploadQueue({
  items,
  onFilesAdded,
  onRemove,
  onReplace,
  onRetry,
  accept,
  multiple = true,
  maxFiles,
  disabled = false,
  variant = "default",
  title = "拖拽文件到此处，或点击选择",
  description = "支持将多个文件加入上传队列",
  browseLabel = "浏览文件",
  limitTitle = "已达附件数量上限",
  limitDescription,
  inputAriaLabel = "上传文件",
  queueAriaLabel = "文件上传队列",
  removeAriaLabel = (item) => `移除附件 ${item.name}`,
  replaceAriaLabel = (item) => `替换附件 ${item.name}`,
  retryAriaLabel = (item) => `重试上传 ${item.name}`,
  renderItemBody,
  className,
}: {
  items: readonly FileUploadQueueItem[]
  onFilesAdded: (files: File[]) => void
  onRemove?: (item: FileUploadQueueItem) => void
  onReplace?: (item: FileUploadQueueItem) => void
  onRetry?: (item: FileUploadQueueItem) => void
  accept?: string
  multiple?: boolean
  maxFiles?: number
  disabled?: boolean
  variant?: FileUploadVariant
  title?: string
  description?: string
  browseLabel?: string
  limitTitle?: string
  limitDescription?: string
  inputAriaLabel?: string
  queueAriaLabel?: string
  removeAriaLabel?: (item: FileUploadQueueItem) => string
  replaceAriaLabel?: (item: FileUploadQueueItem) => string
  retryAriaLabel?: (item: FileUploadQueueItem) => string
  renderItemBody?: (item: FileUploadQueueItem, index: number) => ReactNode
  className?: string
}) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const dragDepthRef = useRef(0)
  const reduce = useReducedMotion() ?? false
  const [dragging, setDragging] = useState(false)

  const maxReached = maxFiles !== undefined && items.length >= maxFiles
  const dropzoneDisabled = disabled || maxReached
  const centered = variant === "centered"

  const resetDrag = useCallback(() => {
    dragDepthRef.current = 0
    setDragging(false)
  }, [])

  const dispatchFiles = useCallback(
    (fileList: FileList | File[] | null | undefined) => {
      if (disabled || !fileList) return
      const files = Array.from(fileList)
      if (files.length === 0) return
      onFilesAdded(multiple ? files : files.slice(0, 1))
    },
    [disabled, multiple, onFilesAdded]
  )

  return (
    <div className={cn("w-full space-y-2.5", className)}>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        aria-label={inputAriaLabel}
        accept={accept}
        multiple={multiple}
        disabled={dropzoneDisabled}
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          dispatchFiles(event.currentTarget.files)
          event.currentTarget.value = ""
        }}
      />

      {/* BeUI 风格虚线拖拽区（支持 Row / Centered 双形态 + 拖拽悬浮微抬升） */}
      <button
        type="button"
        disabled={dropzoneDisabled}
        data-dragging={dragging}
        onClick={() => inputRef.current?.click()}
        onDragEnter={(event) => {
          if (dropzoneDisabled) return
          event.preventDefault()
          dragDepthRef.current += 1
          setDragging(true)
        }}
        onDragOver={(event) => {
          if (dropzoneDisabled) return
          event.preventDefault()
          event.dataTransfer.dropEffect = "copy"
          setDragging(true)
        }}
        onDragLeave={(event) => {
          if (dropzoneDisabled) return
          event.preventDefault()
          dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
          if (dragDepthRef.current === 0) setDragging(false)
        }}
        onDrop={(event) => {
          if (dropzoneDisabled) return
          event.preventDefault()
          resetDrag()
          dispatchFiles(event.dataTransfer.files)
        }}
        className={cn(
          "group relative flex w-full overflow-hidden rounded-xl border border-dashed border-border-strong/70 bg-background outline-none",
          "transition-[border-color,background-color,transform] duration-200 active:scale-[0.995]",
          "hover:border-foreground/35 hover:bg-card/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-[dragging=true]:border-foreground data-[dragging=true]:bg-accent/50",
          "disabled:pointer-events-none disabled:opacity-55",
          centered
            ? "min-h-44 flex-col items-center justify-center gap-2.5 p-6 text-center"
            : "items-center gap-3.5 px-4 py-3.5 text-left"
        )}
      >
        <motion.span
          aria-hidden="true"
          className={cn(
            "grid shrink-0 place-items-center rounded-full border border-border/80 bg-muted text-foreground",
            centered ? "size-14" : "size-11"
          )}
          animate={reduce ? undefined : { y: dragging ? -2 : 0 }}
          transition={FAST_TRANSITION}
        >
          <UploadCloud className={centered ? "size-6" : "size-5"} />
        </motion.span>

        <span className={cn("min-w-0", centered ? "max-w-sm" : "flex-1")}>
          <span
            className={cn(
              "block font-medium text-heading",
              centered ? "text-sm" : "text-xs sm:text-sm"
            )}
          >
            {maxReached ? limitTitle : title}
          </span>
          <span
            className={cn(
              "block text-xs leading-5 text-muted-foreground",
              centered ? "mt-1" : "mt-0.5"
            )}
          >
            {maxReached
              ? limitDescription ?? `已添加 ${items.length} / ${maxFiles ?? 0} 个文件`
              : description}
          </span>
        </span>

        <span
          className={cn(
            "shrink-0 rounded-full border border-border-strong/75 bg-background text-xs font-medium text-heading transition-colors duration-150 group-hover:bg-muted",
            centered ? "mt-1 px-4 py-1.5" : "px-3 py-1.5"
          )}
        >
          {browseLabel}
        </span>
      </button>

      {/* BeUI 风格文件队列列表 */}
      {items.length > 0 && (
        <ul aria-label={queueAriaLabel} className="space-y-2">
          <AnimatePresence initial={false}>
            {items.map((item, index) => {
              const status = item.status ?? "queued"
              const LeadingIcon = getFileTypeIcon(item)
              const hasExplicitProgress =
                typeof item.progress === "number" && Number.isFinite(item.progress)
              const clampedProgress =
                status === "success"
                  ? 100
                  : hasExplicitProgress
                    ? Math.max(0, Math.min(100, item.progress!))
                    : undefined
              const showProgress =
                status === "uploading" || (status === "success" && hasExplicitProgress)

              return (
                <motion.li
                  key={item.id}
                  layout={!reduce}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={ROW_TRANSITION}
                  className={cn(
                    "relative overflow-hidden rounded-xl border border-border bg-background p-3 transition-colors",
                    status === "error" && "border-destructive/45"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground",
                        status === "error" && "bg-destructive/10 text-destructive",
                        status === "success" && "bg-success/10 text-success"
                      )}
                    >
                      <LeadingIcon className="size-[18px]" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p
                              className="truncate text-sm font-medium text-heading"
                              title={item.name}
                            >
                              {item.name}
                            </p>
                            {item.badge && (
                              <span className="shrink-0 rounded-full border border-border bg-muted/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <p
                            className={cn(
                              "mt-0.5 text-xs text-muted-foreground tabular-nums",
                              status === "error" && item.error && "text-destructive"
                            )}
                          >
                            <span>
                              {getFileKindLabel(item)} · {formatFileSize(item.size)}
                            </span>
                            {status === "error" && item.error ? (
                              <span> · {item.error}</span>
                            ) : null}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5">
                          <StatusIcon status={status} reduce={reduce} />
                          {status === "error" && onRetry ? (
                            <QueueIconButton
                              label={retryAriaLabel(item)}
                              disabled={disabled}
                              onClick={() => onRetry(item)}
                            >
                              <RotateCcw className="size-3.5" />
                            </QueueIconButton>
                          ) : null}
                          {onReplace ? (
                            <QueueIconButton
                              label={replaceAriaLabel(item)}
                              disabled={disabled}
                              onClick={() => onReplace(item)}
                            >
                              <RefreshCw className="size-3.5" />
                            </QueueIconButton>
                          ) : null}
                          {onRemove ? (
                            <QueueIconButton
                              label={removeAriaLabel(item)}
                              disabled={disabled}
                              destructive
                              onClick={() => onRemove(item)}
                            >
                              <X className="size-3.5" />
                            </QueueIconButton>
                          ) : null}
                        </div>
                      </div>

                      {showProgress ? (
                        <div
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={
                            clampedProgress !== undefined
                              ? Math.round(clampedProgress)
                              : undefined
                          }
                          aria-label={`${item.name} 上传进度`}
                          className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted"
                        >
                          {clampedProgress !== undefined ? (
                            <motion.div
                              className={cn(
                                "h-full rounded-full",
                                status === "success" ? "bg-success" : "bg-primary"
                              )}
                              style={{ transformOrigin: "left" }}
                              initial={false}
                              animate={{ scaleX: clampedProgress / 100 }}
                              transition={{ duration: 0.28, ease: EASE_OUT }}
                            />
                          ) : (
                            <motion.div
                              className="h-full w-2/5 rounded-full bg-primary"
                              initial={{ x: "-100%" }}
                              animate={reduce ? { x: "75%" } : { x: "300%" }}
                              transition={
                                reduce
                                  ? undefined
                                  : {
                                      duration: 1.2,
                                      repeat: Infinity,
                                      ease: "easeInOut",
                                    }
                              }
                            />
                          )}
                        </div>
                      ) : null}

                      {renderItemBody ? (
                        <div className="mt-2.5">{renderItemBody(item, index)}</div>
                      ) : null}
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}
