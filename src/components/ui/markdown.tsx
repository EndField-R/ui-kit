import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"

/** 轻量 Markdown 渲染：适配聊天气泡与结果卡片，不依赖 typography 插件。 */
export function Markdown({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn("bg-reading text-body text-foreground break-words", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="mt-2 first:mt-0">{children}</p>,
          h1: ({ children }) => <h1 className="font-heading mt-4 text-page-title font-semibold first:mt-0">{children}</h1>,
          h2: ({ children }) => <h2 className="mt-4 text-base font-semibold first:mt-0">{children}</h2>,
          h3: ({ children }) => <h3 className="mt-3 text-section-title font-semibold first:mt-0">{children}</h3>,
          ul: ({ children }) => <ul className="mt-2 list-disc space-y-1 pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="mt-2 list-decimal space-y-1 pl-5">{children}</ol>,
          li: ({ children }) => <li className="leading-6">{children}</li>,
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noreferrer" className="text-link underline underline-offset-2">
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="mt-2 border-l-2 border-border bg-muted px-3 py-2 text-foreground">{children}</blockquote>
          ),
          code: ({ children }) => <code className="rounded bg-inset px-1 py-0.5 font-mono text-xs">{children}</code>,
          pre: ({ children }) => <pre className="mt-2 overflow-x-auto rounded-md border bg-code-block p-3 first:mt-0 [&>code]:bg-transparent [&>code]:p-0">{children}</pre>,
          table: ({ children }) => (
            <div className="mt-2 overflow-x-auto">
              <table className="w-full border-collapse text-xs">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="border-b bg-inset px-2 py-1 text-left font-medium">{children}</th>,
          td: ({ children }) => <td className="border-b px-2 py-1 align-top">{children}</td>,
          hr: () => <hr className="my-3 border-border" />,
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}
