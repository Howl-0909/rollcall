import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Tabs —— 对应 components.md §7
 * 横向 tab 栏高 40px，底边 1px --color-border-strong；选中文字为前景色，
 * 底部由单一蓝色指示条以 240ms emphasized 滑动到当前 tab。
 */
function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-4", className)}
      {...props}
    />
  )
}

function TabsList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  const listRef = React.useRef<HTMLDivElement>(null)
  const [indicator, setIndicator] = React.useState({ left: 0, width: 0 })

  React.useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return

    const measure = () => {
      const active = list.querySelector<HTMLElement>(
        '[data-slot="tabs-trigger"][data-state="active"]',
      )
      if (!active) {
        setIndicator((prev) => (prev.width === 0 ? prev : { left: 0, width: 0 }))
        return
      }
      const next = { left: active.offsetLeft, width: active.offsetWidth }
      setIndicator((prev) =>
        prev.left === next.left && prev.width === next.width ? prev : next,
      )
    }

    measure()

    const mutation = new MutationObserver(measure)
    mutation.observe(list, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-state", "disabled"],
      childList: true,
    })

    const resize = new ResizeObserver(measure)
    resize.observe(list)

    return () => {
      mutation.disconnect()
      resize.disconnect()
    }
  }, [])

  return (
    <TabsPrimitive.List
      ref={listRef}
      data-slot="tabs-list"
      className={cn(
        "relative flex h-10 w-full items-center justify-start border-b border-border-strong",
        className,
      )}
      {...props}
    >
      {children}
      <span
        aria-hidden="true"
        data-slot="tabs-indicator"
        className="rc-tabs-indicator pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-accent"
        style={{
          width: indicator.width,
          transform: `translateX(${indicator.left}px)`,
          opacity: indicator.width > 0 ? 1 : 0,
        }}
      />
    </TabsPrimitive.List>
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-10 shrink-0 items-center justify-center px-4 text-body font-medium whitespace-nowrap",
        "text-muted-foreground transition-colors duration-(--duration-fast) ease-standard",
        "hover:text-foreground data-[state=active]:text-foreground",
        "disabled:pointer-events-none disabled:opacity-45",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("rc-anim-fade-up flex-1 outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
