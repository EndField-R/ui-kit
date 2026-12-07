import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-md border border-input bg-black/[0.02] px-2.5 py-2 text-base transition-[background-color,border-color,box-shadow] outline-none placeholder:text-muted-foreground hover:border-[color:var(--border-strong)] focus-visible:border-[color:var(--focus-ring)] focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 md:text-sm dark:bg-white/[0.035] dark:focus-visible:bg-white/[0.05] dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/35",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
