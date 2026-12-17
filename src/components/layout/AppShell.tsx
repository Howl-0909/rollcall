import type { ReactNode } from "react"

import { Sidebar, type AppRouteKey } from "@/components/layout/Sidebar"
import { Titlebar } from "@/components/layout/Titlebar"

interface AppShellProps {
  activeRoute: AppRouteKey
  title: string
  actions?: ReactNode
  children: ReactNode
}

/**
 * AppShell —— 对应 MASTER §4.3 / components.md §1
 * Titlebar (40px) → [Sidebar (224px) | Main = Topbar (56px) + Content]。
 * 内容区是唯一纵向滚动容器；内容最大宽 1120px 居中；窄窗（1024–1199）
 * 左右边距收至 24px。
 */
export function AppShell({ activeRoute, title, actions, children }: AppShellProps) {
  return (
    <div className="flex h-full min-h-(--window-min-height) flex-col bg-background text-foreground">
      <Titlebar />
      <div className="flex min-h-0 flex-1">
        <Sidebar activeRoute={activeRoute} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-(--layout-topbar-h) shrink-0 items-center justify-between gap-4 border-b border-border-strong bg-background px-6 min-[1200px]:px-(--layout-content-pad-x)">
            <h1 className="truncate text-h1 text-foreground">{title}</h1>
            {actions ? (
              <div className="flex shrink-0 items-center gap-2">{actions}</div>
            ) : null}
          </header>

          <main className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-(--layout-content-max) px-6 min-[1200px]:px-(--layout-content-pad-x) py-(--layout-content-pad-y)">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
