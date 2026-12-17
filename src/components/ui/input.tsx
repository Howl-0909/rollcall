import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Input —— 对应 components.md §3
 * 高 32px、圆角 6px、1px --color-border-control；focus 蓝边 + 3px 焦点外环。
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-sm border border-border-control bg-surface px-2.5 py-1 text-body text-foreground",
        "transition-colors duration-(--duration-fast) ease-standard",
        "placeholder:text-placeholder",
        "hover:border-foreground-secondary",
        "focus-visible:border-accent focus-visible:shadow-[0_0_0_calc(var(--focus-ring-width)+var(--border-width))_var(--color-focus-shadow)]",
        "aria-invalid:border-destructive",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-background-sunken disabled:text-placeholder",
        "file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        "selection:bg-accent-soft selection:text-accent-soft-foreground",
        className,
      )}
      {...props}
    />
  )
}

export { Input }
