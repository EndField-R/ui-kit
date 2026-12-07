import { useId, useMemo, useState, type KeyboardEvent } from "react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export type ComboboxItem = {
  value: string
  label: string
  description?: string
}

const defaultFilter = (item: ComboboxItem, query: string) =>
  item.label.toLocaleLowerCase().includes(query) ||
  item.value.toLocaleLowerCase().includes(query)

/**
 * 通用 Combobox（方案 Phase 1/5）：输入 + 过滤列表 + 键盘导航，
 * 交互下沉自原 omv/model-combobox，供模型选择等所有可输入下拉场景复用。
 */
export function Combobox({
  value,
  items,
  onChange,
  placeholder,
  emptyText,
  filter = defaultFilter,
  className,
}: {
  value: string
  items: ComboboxItem[]
  onChange: (value: string) => void
  placeholder?: string
  /** 过滤后无匹配时的提示文案；默认隐藏列表。 */
  emptyText?: string
  filter?: (item: ComboboxItem, query: string) => boolean
  className?: string
}) {
  const listboxId = useId()
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const options = useMemo(() => {
    const query = value.trim().toLocaleLowerCase()
    if (!query) return items
    return items.filter((item) => filter(item, query))
  }, [items, value, filter])

  const visible = open && (options.length > 0 || Boolean(emptyText))

  const choose = (option: ComboboxItem) => {
    onChange(option.value)
    setOpen(false)
    setActiveIndex(0)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!items.length) return
    if (event.key === "ArrowDown") {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((current) =>
        options.length ? (current + 1) % options.length : 0
      )
    }
    if (event.key === "ArrowUp") {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((current) =>
        options.length ? (current - 1 + options.length) % options.length : 0
      )
    }
    if (event.key === "Enter" && visible && options[activeIndex]) {
      event.preventDefault()
      choose(options[activeIndex])
    }
    if (event.key === "Escape") setOpen(false)
  }

  return (
    <div className={cn("relative min-w-0 flex-1", className)}>
      <Input
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={visible}
        aria-activedescendant={
          visible ? `${listboxId}-option-${activeIndex}` : undefined
        }
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
          setActiveIndex(0)
          setOpen(Boolean(items.length))
        }}
        onFocus={() => setOpen(Boolean(items.length))}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
      />
      {visible && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute top-full right-0 left-0 z-50 mt-1 max-h-52 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-sm"
        >
          {options.length === 0 && emptyText ? (
            <p className="px-2.5 py-2 text-sm text-muted-foreground">
              {emptyText}
            </p>
          ) : (
            options.map((option, index) => (
              <button
                key={option.value}
                id={`${listboxId}-option-${index}`}
                type="button"
                role="option"
                aria-selected={option.value === value}
                className={cn(
                  "block w-full rounded-sm px-2.5 py-2 text-left text-sm transition-colors outline-none hover:bg-muted focus-visible:bg-muted",
                  index === activeIndex && "bg-muted",
                  option.value === value && "font-medium"
                )}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => {
                  event.preventDefault()
                  choose(option)
                }}
              >
                {option.label}
                {option.description && (
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {option.description}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
