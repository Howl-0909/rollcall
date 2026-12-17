import { useEffect, useState } from "react"
import {
  Gear,
  Microphone,
  Users,
  Waveform,
  type Icon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppShell } from "@/components/layout/AppShell"
import type { AppRouteKey } from "@/components/layout/Sidebar"
import { MeetingsSamplePage } from "@/pages/MeetingsSamplePage"
import { ThemeProvider } from "@/theme/ThemeProvider"

const ROUTE_KEYS: AppRouteKey[] = ["recording", "meetings", "teams", "settings"]

type Route = AppRouteKey | "not-found"

function parseRoute(hash: string): Route {
  const key = hash.replace(/^#\/?/, "").split("/")[0]
  if (!key) return "meetings"
  return (ROUTE_KEYS as string[]).includes(key) ? (key as AppRouteKey) : "not-found"
}

function navigate(route: AppRouteKey) {
  window.location.hash = `#/${route}`
}

const ROUTE_META: Record<
  AppRouteKey,
  { title: string; description: string; icon: Icon }
> = {
  recording: {
    title: "录音",
    description: "选择 Team、勾选参会成员并开始录音；录音页将在后续迭代中接入。",
    icon: Microphone,
  },
  meetings: {
    title: "会议",
    description: "",
    icon: Waveform,
  },
  teams: {
    title: "团队",
    description: "维护 Team 与成员信息、录入声纹样本；团队页将在后续迭代中接入。",
    icon: Users,
  },
  settings: {
    title: "设置",
    description: "配置 LLM 供应商、模型管理与外观；设置页将在后续迭代中接入。",
    icon: Gear,
  },
}

function PlaceholderPage({
  title,
  description,
  Icon,
}: {
  title: string
  description: string
  Icon: Icon
}) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center gap-2 text-center">
      <Icon aria-hidden="true" size={24} className="text-placeholder" />
      <h2 className="text-h2 text-foreground">{title}</h2>
      <p className="max-w-[420px] text-body text-muted-foreground">{description}</p>
    </div>
  )
}

function AppRoutes() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute(window.location.hash))
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  // 全局快捷键 Cmd/Ctrl+1…4（输入态不触发），见 MASTER §4.5
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return
      }
      const index = Number(event.key) - 1
      if (index >= 0 && index < ROUTE_KEYS.length) {
        event.preventDefault()
        navigate(ROUTE_KEYS[index])
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  if (route === "not-found") {
    return (
      <AppShell activeRoute="meetings" title="会议">
        <div className="flex min-h-[420px] flex-col items-center justify-center gap-2 text-center">
          <Waveform aria-hidden="true" size={24} className="text-placeholder" />
          <h2 className="text-h2 text-foreground">页面不存在或已删除</h2>
          <p className="max-w-[420px] text-body text-muted-foreground">
            这个地址没有对应的页面，请返回会议列表继续。
          </p>
          <Button variant="accent" size="sm" onClick={() => navigate("meetings")}>
            返回会议列表
          </Button>
        </div>
      </AppShell>
    )
  }

  if (route === "meetings") {
    return (
      <AppShell
        activeRoute="meetings"
        title="会议"
        actions={
          <Button variant="accent" size="md" onClick={() => navigate("recording")}>
            <Microphone aria-hidden="true" />
            去录音
          </Button>
        }
      >
        <MeetingsSamplePage />
      </AppShell>
    )
  }

  const meta = ROUTE_META[route]
  return (
    <AppShell activeRoute={route} title={meta.title}>
      <PlaceholderPage title={meta.title} description={meta.description} Icon={meta.icon} />
    </AppShell>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <TooltipProvider>
        <AppRoutes />
      </TooltipProvider>
    </ThemeProvider>
  )
}
