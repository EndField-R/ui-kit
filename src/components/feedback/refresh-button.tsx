import { Button } from "@/components/ui/button"
import { Check, RefreshCw } from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { formatClock } from "@/lib/format"

export function RefreshButton({
  loading = false,
  disabled = false,
  label,
  onClick,
  variant = "ghost",
  size = "icon",
  className,
  updatedAt,
  success = false,
}: {
  loading?: boolean
  disabled?: boolean
  label: string
  onClick: () => void
  variant?: "ghost" | "outline"
  size?: "icon" | "icon-sm"
  className?: string
  updatedAt?: number
  success?: boolean
}) {
  const updatedLabel = updatedAt
    ? `更新于 ${formatClock(updatedAt)}`
    : undefined
  return (
    <span className="inline-flex items-center gap-2">
      {updatedLabel && (
        <span className="hidden text-xs font-normal text-muted-foreground sm:inline">
          {updatedLabel}
        </span>
      )}
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant={variant}
              size={size}
              onClick={onClick}
              disabled={loading || disabled}
              aria-label={loading ? `${label}中` : label}
              aria-busy={loading}
              className={cn(
                "transition-[transform,color,background-color] duration-200 ease-in-out active:scale-[0.94]",
                !loading && !success && "hover:-rotate-12",
                className
              )}
            />
          }
        >
          {success ? (
            <Check className="text-success" />
          ) : (
            <RefreshCw
              className={cn(
                "transition-transform duration-200 ease-in-out",
                loading && "animate-spin motion-reduce:animate-none"
              )}
            />
          )}
        </TooltipTrigger>
        <TooltipContent>
          {loading
            ? `${label}中`
            : updatedLabel
              ? `${label} · ${updatedLabel}`
              : label}
        </TooltipContent>
      </Tooltip>
    </span>
  )
}
