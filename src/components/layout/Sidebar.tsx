import * as React from "react"
import {
  CheckCircle,
  Gear,
  Microphone,
  Users,
  Waveform,
  type Icon,
} from "@phosphor-icons/react"

import { cn } from "@/lib/utils"

export type AppRouteKey = "recording" | "meetings" | "teams" | "settings"

const NAV_ITEMS: Array<{
  key: AppRouteKey
  label: string
  href: string
  icon: Icon
  shortcut: string
}> = [
  { key: "recording", label: "录音", href: "#/recording", icon: Microphone, shortcut: "⌘1" },
  { key: "meetings", label: "会议", href: "#/meetings", icon: Waveform, shortcut: "⌘2" },
  { key: "teams", label: "团队", href: "#/teams", icon: Users, shortcut: "⌘3" },
  { key: "settings", label: "设置", href: "#/settings", icon: Gear, shortcut: "⌘4" },
]

interface SidebarProps {
  activeRoute: AppRouteKey
}

/**
 * Sidebar —— 宽 224px，--color-background-subtle；导航项高 36px。
 * 当前项：--color-accent-soft 底 + 蓝字 + 左侧 3px 指示条（单一元素滑动）。
 */
export function Sidebar({ activeRoute }: SidebarProps) {
  const navRef = React.useRef<HTMLElement>(null)
  const [indicatorTop, setIndicatorTop] = React.useState(8)

  React.useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const active = nav.querySelector<HTMLElement>('[aria-current="page"]')
    if (!active) return
    setIndicatorTop(active.offsetTop + (active.offsetHeight - 20) / 2)

    const resize = new ResizeObserver(() => {
      const current = nav.querySelector<HTMLElement>('[aria-current="page"]')
      if (current) {
        setIndicatorTop(current.offsetTop + (current.offsetHeight - 20) / 2)
      }
    })
    resize.observe(nav)
    return () => resize.disconnect()
  }, [activeRoute])

  return (
    <aside className="flex w-(--layout-sidebar-w) shrink-0 flex-col border-r border-border bg-background-subtle">
      <nav
        ref={navRef}
        aria-label="主导航"
        className="relative flex flex-col gap-0.5 px-2 py-2"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 h-5 w-[3px] rounded-r-[2px] bg-accent transition-transform duration-(--duration-moderate) ease-emphasized"
          style={{ transform: `translateY(${indicatorTop}px)` }}
        />

        {NAV_ITEMS.map((item) => {
          const IconComponent = item.icon
          const active = item.key === activeRoute
          return (
            <a
              key={item.key}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rc-btn flex h-9 items-center gap-2 rounded-sm px-2.5 text-body font-medium no-underline",
                "text-foreground-secondary hover:bg-background-sunken hover:text-foreground",
                active && "bg-accent-soft text-accent-soft-foreground hover:bg-accent-soft hover:text-accent-soft-foreground",
              )}
            >
              <IconComponent
                aria-hidden="true"
                size={20}
                weight={active ? "fill" : "regular"}
                className={cn(active && "rc-anim-pop")}
              />
              <span className="flex-1 truncate">{item.label}</span>
              <span className="text-xs text-muted-foreground" aria-hidden="true">
                {item.shortcut}
              </span>
            </a>
          )
        })}
      </nav>

      <div className="mt-auto border-t border-border p-3">
        <a
          href="#/settings"
          className="flex h-9 items-center gap-2 rounded-sm px-2 text-sm no-underline transition-colors duration-(--duration-fast) ease-standard hover:bg-background-sunken"
        >
          <CheckCircle
            aria-hidden="true"
            size={18}
            weight="fill"
            className="shrink-0 text-success"
          />
          <span className="truncate text-muted-foreground">本地模型已就绪</span>
        </a>
      </div>
    </aside>
  )
}
