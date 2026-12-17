import { Monitor, Moon, Sun } from "@phosphor-icons/react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useTheme, type Appearance } from "@/theme/ThemeProvider"
import { cn } from "@/lib/utils"

const OPTIONS: Array<{
  value: Appearance
  label: string
  icon: typeof Sun
}> = [
  { value: "light", label: "浅色", icon: Sun },
  { value: "dark", label: "深色", icon: Moon },
  { value: "system", label: "跟随系统", icon: Monitor },
]

/**
 * Titlebar —— 高 40px，可拖拽区；左侧预留 macOS 红绿灯 78px。
 * 右上角为主题外观分段控件（SegmentedControl，滑块 180ms emphasized）。
 */
export function Titlebar() {
  const { appearance, setAppearance } = useTheme()
  const activeIndex = OPTIONS.findIndex((option) => option.value === appearance)

  return (
    <header className="app-drag flex h-(--layout-titlebar-h) shrink-0 items-center justify-between border-b border-border bg-background-subtle pr-3 pl-[78px] select-none">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-2 rounded-full bg-primary"
        />
        <span className="text-sm font-semibold text-foreground">Rollcall</span>
        <span className="text-xs text-muted-foreground">点名</span>
      </div>

      <div
        role="group"
        aria-label="外观"
        className="app-no-drag relative grid h-8 w-[88px] grid-cols-3 items-center rounded-md bg-background-sunken p-0.5"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 left-0.5 size-7 rounded-sm bg-surface shadow-xs transition-transform duration-(--duration-base) ease-emphasized"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        />
        {OPTIONS.map((option) => {
          const Icon = option.icon
          const active = option.value === appearance
          return (
            <Tooltip key={option.value}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={option.label}
                  aria-pressed={active}
                  onClick={() => setAppearance(option.value)}
                  className={cn(
                    "relative z-10 inline-flex size-7 items-center justify-center rounded-sm transition-colors duration-(--duration-fast) ease-standard",
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon aria-hidden="true" size={16} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">{option.label}</TooltipContent>
            </Tooltip>
          )
        })}
      </div>
    </header>
  )
}
