import { useMemo, useState, type CSSProperties, type ReactNode } from "react"
import {
  ArrowClockwise,
  Check,
  DotsThree,
  DownloadSimple,
  FileText,
  MagnifyingGlass,
  Microphone,
  Record as RecordIcon,
  TextT,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react"

import { AudioPlayerBar } from "@/components/AudioPlayerBar"
import { SpeakerChip, type SpeakerColorIndex } from "@/components/SpeakerChip"
import { StatusBadge, type StatusTone } from "@/components/StatusBadge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useTheme } from "@/theme/ThemeProvider"

interface MeetingItem {
  id: string
  title: string
  meta: string
  duration: string
  parseTone: StatusTone
  parseLabel: string
  minutesTone: StatusTone
  minutesLabel: string
  failed?: boolean
}

const MEETINGS: MeetingItem[] = [
  {
    id: "m1",
    title: "产品周会 - 12月17日",
    meta: "产品 Team · 2026-12-17 14:30",
    duration: "32:18",
    parseTone: "running",
    parseLabel: "解析中 · 说话人分离",
    minutesTone: "neutral",
    minutesLabel: "纪要将生成",
  },
  {
    id: "m2",
    title: "技术评审：支付回调重构",
    meta: "研发 Team · 2026-12-16 10:00",
    duration: "48:05",
    parseTone: "success",
    parseLabel: "已完成",
    minutesTone: "success",
    minutesLabel: "纪要已完成",
  },
  {
    id: "m3",
    title: "设计走查 - 移动端首页",
    meta: "设计 Team · 2026-12-15 16:20",
    duration: "25:42",
    parseTone: "danger",
    parseLabel: "解析失败",
    minutesTone: "neutral",
    minutesLabel: "未生成",
    failed: true,
  },
  {
    id: "m4",
    title: "季度复盘准备会",
    meta: "运营 Team · 2026-12-12 09:30",
    duration: "12:08",
    parseTone: "neutral",
    parseLabel: "待解析",
    minutesTone: "neutral",
    minutesLabel: "未生成",
  },
]

interface Utterance {
  id: string
  time: string
  speakerIndex: SpeakerColorIndex
  name: string
  role: string
  text: string
  active?: boolean
}

const UTTERANCES: Utterance[] = [
  {
    id: "u1",
    time: "00:12",
    speakerIndex: 1,
    name: "张三",
    role: "产品经理",
    text: "我们先过一下上周的待办。支付流程的埋点数据已经补齐，接下来需要在周四前完成灰度和回滚预案。",
    active: true,
  },
  {
    id: "u2",
    time: "00:41",
    speakerIndex: 2,
    name: "李娜",
    role: "后端工程师",
    text: "灰度和回滚预案我来负责，周三前给出第一版，重点是把支付回调的幂等处理补上。",
  },
  {
    id: "u3",
    time: "01:15",
    speakerIndex: 3,
    name: "王敏",
    role: "设计师",
    text: "新版支付结果页的异常态我已经整理成稿，明天发到群里，大家帮忙看一下文案层级。",
  },
  {
    id: "u4",
    time: "01:48",
    speakerIndex: 1,
    name: "张三",
    role: "产品经理",
    text: "好的，那这周的重点就很明确了：埋点上线、灰度预案、异常态走查，周五下午我们再看一次进展。",
  },
]

const SPEAKER_SAMPLES: Array<{ name: string; role: string; index: SpeakerColorIndex }> = [
  { name: "张三", role: "产品经理", index: 1 },
  { name: "李娜", role: "后端工程师", index: 2 },
  { name: "王敏", role: "设计师", index: 3 },
  { name: "陈涛", role: "测试工程师", index: 4 },
  { name: "赵磊", role: "运营", index: 5 },
  { name: "孙静", role: "数据分析", index: 6 },
  { name: "周凯", role: "前端工程师", index: 7 },
  { name: "吴悠", role: "商务", index: 8 },
]

function UtteranceRow({ utterance }: { utterance: Utterance }) {
  const active = Boolean(utterance.active)
  return (
    <div
      className={cn(
        "grid grid-cols-[3px_minmax(0,1fr)] gap-3 rounded-md px-3 py-2.5 transition-colors duration-(--duration-base) ease-standard",
        active ? "bg-accent-soft" : "hover:bg-background-subtle",
      )}
    >
      <span
        aria-hidden="true"
        className="w-[3px] rounded-[2px]"
        style={{ background: `var(--speaker-${utterance.speakerIndex}-dot)` }}
      />
      <div className="min-w-0">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={cn(
              "rounded-xs px-0.5 text-xs tabular-nums transition-colors duration-(--duration-fast) ease-standard",
              active
                ? "text-accent-soft-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {utterance.time}
          </button>
          <SpeakerChip colorIndex={utterance.speakerIndex}>
            {utterance.name} · {utterance.role}
          </SpeakerChip>
        </div>
        <p className="max-w-(--layout-reading-max) text-body-lg text-foreground">
          {utterance.text}
        </p>
      </div>
    </div>
  )
}

function SampleSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-h3 text-foreground">{title}</h3>
      {children}
    </section>
  )
}

export function MeetingsSamplePage() {
  const { reducedMotion, setReducedMotion } = useTheme()
  const [query, setQuery] = useState("")
  const [confirmOpen, setConfirmOpen] = useState(false)

  const filteredMeetings = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    if (!keyword) return MEETINGS
    return MEETINGS.filter((meeting) =>
      `${meeting.title} ${meeting.meta}`.toLowerCase().includes(keyword),
    )
  }, [query])

  return (
    <div className="flex flex-col gap-5">
      {/* 会议列表示例 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-[320px]">
          <MagnifyingGlass
            aria-hidden="true"
            size={16}
            className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="搜索会议"
            placeholder="搜索会议标题或转写内容"
            className="pl-8"
          />
        </div>
        <span className="text-sm text-muted-foreground tabular-nums">
          共 {filteredMeetings.length} 场会议
        </span>
      </div>

      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle>最近会议</CardTitle>
          <CardDescription>按开始时间倒序 · 示例数据</CardDescription>
          <CardAction>
            <StatusBadge tone="info">会议列表</StatusBadge>
          </CardAction>
        </CardHeader>

        {filteredMeetings.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-5 py-10 text-center">
            <MagnifyingGlass
              aria-hidden="true"
              size={24}
              className="text-placeholder"
            />
            <p className="text-body text-foreground">
              没有找到包含“{query.trim()}”的会议
            </p>
            <p className="text-sm text-muted-foreground">
              试试其他标题、Team 名或日期关键词。
            </p>
            <Button variant="secondary" size="sm" onClick={() => setQuery("")}>
              清除搜索
            </Button>
          </div>
        ) : (
          <div className="flex flex-col">
            {filteredMeetings.map((meeting, index) => (
              <div
                key={meeting.id}
                style={{ "--rc-stagger-index": Math.min(index, 5) } as CSSProperties}
                className="rc-anim-list-item flex min-h-(--layout-row-h) items-center gap-4 border-b border-border px-5 py-3 transition-colors duration-(--duration-fast) ease-standard last:border-b-0 hover:bg-background-subtle"
              >
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate text-body font-medium text-foreground"
                    title={meeting.title}
                  >
                    {meeting.title}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-muted-foreground">
                    {meeting.meta}
                  </p>
                </div>

                <span className="hidden w-12 shrink-0 text-right text-sm text-muted-foreground tabular-nums min-[1200px]:inline">
                  {meeting.duration}
                </span>

                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge tone={meeting.parseTone}>{meeting.parseLabel}</StatusBadge>
                  {meeting.failed ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-accent-soft-foreground hover:bg-accent-soft hover:text-accent-soft-foreground"
                    >
                      <ArrowClockwise aria-hidden="true" />
                      重试
                    </Button>
                  ) : (
                    <StatusBadge
                      tone={meeting.minutesTone}
                      className="hidden min-[1200px]:inline-flex"
                    >
                      {meeting.minutesLabel}
                    </StatusBadge>
                  )}

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`更多操作：${meeting.title}`}
                      >
                        <DotsThree aria-hidden="true" size={18} weight="bold" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">更多操作</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 会议复盘 + 组件验证 */}
      <div className="grid items-start gap-5 min-[1200px]:grid-cols-[minmax(0,1fr)_var(--layout-rail-w)]">
        <Card>
          <CardHeader>
            <CardTitle>产品周会 - 12月17日</CardTitle>
            <CardDescription>
              产品 Team · 2026-12-17 14:30 · 32 分 18 秒
            </CardDescription>
            <CardAction>
              <div className="flex items-center gap-2">
                <StatusBadge tone="success">已完成</StatusBadge>
                <StatusBadge tone="success" className="hidden min-[1200px]:inline-flex">
                  纪要已完成
                </StatusBadge>
              </div>
            </CardAction>
          </CardHeader>

          <CardContent className="flex flex-col gap-4">
            <AudioPlayerBar />

            <Tabs defaultValue="transcript">
              <TabsList aria-label="会议内容">
                <TabsTrigger value="transcript">
                  <TextT aria-hidden="true" />
                  转写全文
                </TabsTrigger>
                <TabsTrigger value="minutes">
                  <FileText aria-hidden="true" />
                  会议纪要
                </TabsTrigger>
                <TabsTrigger value="export">
                  <DownloadSimple aria-hidden="true" />
                  导出
                </TabsTrigger>
              </TabsList>

              <TabsContent value="transcript">
                <div className="flex flex-col gap-0.5">
                  {UTTERANCES.map((utterance) => (
                    <UtteranceRow key={utterance.id} utterance={utterance} />
                  ))}
                  <div className="grid grid-cols-[3px_minmax(0,1fr)] gap-3 rounded-md px-3 py-2.5 hover:bg-background-subtle">
                    <span
                      aria-hidden="true"
                      className="w-[3px] rounded-[2px] bg-warning"
                    />
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-muted-foreground tabular-nums">
                          02:05
                        </span>
                        <SpeakerChip unknown>未知说话人 1 · 待指认</SpeakerChip>
                      </div>
                      <p className="max-w-(--layout-reading-max) text-body-lg text-foreground">
                        我补充一下，如果灰度期间订单量突增，我们可以先把新链路切回旧版本。
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="minutes">
                <article className="flex max-w-(--layout-reading-max) flex-col gap-3 text-body-lg text-foreground">
                  <h3 className="text-h2 text-foreground">摘要</h3>
                  <ul className="list-disc space-y-1 pl-5">
                    <li>支付流程埋点数据已补齐，本周四前完成灰度与回滚预案。</li>
                    <li>支付回调的幂等处理列为灰度前必须项，由李娜负责。</li>
                    <li>新版支付结果页异常态走查安排在周三上午。</li>
                  </ul>

                  <h3 className="pt-2 text-h2 text-foreground">待办事项</h3>
                  <div className="overflow-x-auto rounded-sm border border-border-strong">
                    <table className="w-full border-collapse text-left text-body">
                      <thead className="bg-background-subtle text-xs text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2 font-medium">事项</th>
                          <th className="px-3 py-2 font-medium">负责人</th>
                          <th className="px-3 py-2 font-medium">截止时间</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ["灰度与回滚预案第一版", "李娜", "2026-12-18"],
                          ["支付结果页异常态走查", "王敏", "2026-12-19"],
                          ["支付流程埋点上线确认", "张三", "2026-12-19"],
                        ].map(([task, owner, due]) => (
                          <tr key={task} className="border-t border-border-strong">
                            <td className="px-3 py-2">{task}</td>
                            <td className="px-3 py-2">{owner}</td>
                            <td className="px-3 py-2 tabular-nums">{due}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </article>
              </TabsContent>

              <TabsContent value="export">
                <div className="flex max-w-(--layout-reading-max) flex-col items-start gap-3">
                  <p className="text-body text-foreground">
                    导出内容为会议纪要，末尾可附带带发言人标签的完整转写附录。
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="accent" size="sm">
                      <FileText aria-hidden="true" />
                      导出 .docx
                    </Button>
                    <Button variant="secondary" size="sm">
                      <FileText aria-hidden="true" />
                      导出 .md
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    导出文件保存在本机，不会上传到网络。
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <Card className="rc-anim-fade-up">
          <CardHeader>
            <CardTitle>组件与主题验证</CardTitle>
            <CardDescription>
              切换右上角外观，检查 Light / Dark、焦点环、按钮态与动效降级。
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-5">
            <SampleSection title="按钮">
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="accent" size="sm">
                  <Check aria-hidden="true" />
                  保存
                </Button>
                <Button variant="record" size="sm">
                  <RecordIcon aria-hidden="true" weight="fill" />
                  开始录音
                </Button>
                <Button variant="secondary" size="sm">
                  测试连接
                </Button>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon-sm" aria-label="重新检测">
                      <ArrowClockwise aria-hidden="true" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">重新检测</TooltipContent>
                </Tooltip>
                <Button variant="accent" size="sm" disabled>
                  保存中…
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="record" size="record-lg">
                  <Microphone aria-hidden="true" />
                  开始录音
                </Button>
                <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                  <DialogTrigger asChild>
                    <Button variant="danger-ghost" size="sm">
                      <Trash aria-hidden="true" />
                      删除会议
                    </Button>
                  </DialogTrigger>
                  <DialogContent size="confirm">
                    <DialogHeader>
                      <DialogTitle>
                        删除会议《产品周会 - 12月17日》？
                      </DialogTitle>
                      <DialogDescription>
                        将同时删除该会议的录音、转写全文和会议纪要，且无法恢复。
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button
                        variant="secondary"
                        autoFocus
                        onClick={() => setConfirmOpen(false)}
                      >
                        保留会议
                      </Button>
                      <Button variant="danger" onClick={() => setConfirmOpen(false)}>
                        删除会议
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </SampleSection>

            <SampleSection title="状态徽标">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="neutral">排队中</StatusBadge>
                <StatusBadge tone="info">待解析</StatusBadge>
                <StatusBadge tone="running">解析中 · 转写</StatusBadge>
                <StatusBadge tone="success">已完成</StatusBadge>
                <StatusBadge tone="warning">未匹配</StatusBadge>
                <StatusBadge tone="danger">解析失败</StatusBadge>
              </div>
            </SampleSection>

            <SampleSection title="说话人 8 色">
              <div className="flex flex-wrap items-center gap-2">
                {SPEAKER_SAMPLES.map((speaker) => (
                  <SpeakerChip key={speaker.index} colorIndex={speaker.index}>
                    {speaker.name} · {speaker.role}
                  </SpeakerChip>
                ))}
                <SpeakerChip unknown>未知说话人 1 · 待指认</SpeakerChip>
              </div>
            </SampleSection>

            <SampleSection title="表单与动效偏好">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="sample-team-name">团队名称</Label>
                <Input id="sample-team-name" defaultValue="产品 Team" />
                <p className="text-xs text-muted-foreground">
                  用于区分不同项目的会议记录。
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-background-subtle px-3 py-2.5">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <Label htmlFor="reduced-motion" className="text-foreground">
                    减少动效
                  </Label>
                  <span
                    id="reduced-motion-desc"
                    className="text-xs text-muted-foreground"
                  >
                    关闭呼吸、位移与微光动画
                  </span>
                </div>
                <Switch
                  id="reduced-motion"
                  checked={reducedMotion}
                  onCheckedChange={setReducedMotion}
                  aria-describedby="reduced-motion-desc"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="sample-invalid-url">自定义接口地址</Label>
                <Input
                  id="sample-invalid-url"
                  defaultValue="api.example.com"
                  aria-invalid="true"
                  aria-describedby="sample-invalid-url-error"
                />
                <p
                  id="sample-invalid-url-error"
                  role="alert"
                  className="flex items-center gap-1 text-xs text-destructive-soft-foreground"
                >
                  <WarningCircle aria-hidden="true" size={14} />
                  请输入以 https:// 开头的地址，例如 https://api.example.com/v1
                </p>
              </div>
            </SampleSection>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
