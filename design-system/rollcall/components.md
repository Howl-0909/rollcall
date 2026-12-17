# Rollcall 组件规范

> 依赖：`tokens.css`（所有取值来自 CSS 变量）+ `MASTER.md`（规则）。页面级用法见 `pages/*.md`。
> 下文 `.btn-accent` 等类名是约定命名，实现时可映射到 React 组件（推荐 `data-variant` / `data-size` 属性选择器或 Tailwind arbitrary values）。

---

## 0. 动效约定（先读）

统一使用 `tokens.css` §6 的 `--duration-*` / `--ease-*` / `--spring-*` / `--motion-*` 变量，不在组件里写裸毫秒数。通用规则：

- **进入慢、退出快**：进入取该组件标注的时长，退出取 60–70%（`--ease-exit`）。
- **可打断**：同一元素的进入动画未结束时再次触发，直接跳到新目标（`transition` 天然如此；WAAPI / `motion` 需取消旧动画）。
- **不锁交互**：动画期间 `pointer-events` 保持可用；焦点在动画开始前就位（Dialog 打开后立刻可 Tab）。
- **不阻塞布局**：只动 `transform` / `opacity` / 颜色；表格行高、按钮宽度不做过渡。
- **循环动效**只在“进行中”状态出现（录制、解析、生成、下载、骨架），状态结束立刻停止；`visibilitychange` 隐藏时暂停。
- **减少动效**：按 `MASTER.md` §5.5 矩阵降级——每个组件标注“RM:”给出降级后的样子。判断条件：`prefers-reduced-motion: reduce` 或 `<html data-reduced-motion="true">`。

通用关键帧（可放全局 CSS）：

```css
@keyframes rc-fade-up { from { opacity: 0; transform: translateY(var(--motion-distance-sm)); } to { opacity: 1; transform: none; } }
@keyframes rc-pop     { from { opacity: 0; transform: scale(var(--motion-scale-pop)); } to { opacity: 1; transform: none; } }
@keyframes rc-shimmer { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
@keyframes rc-ripple  { from { opacity: .35; transform: scale(1); } to { opacity: 0; transform: scale(1.6); } }
@keyframes rc-pulse   { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .4; transform: scale(1.15); } }
@keyframes rc-caret   { 50% { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .rc-anim { animation: none !important; transition-duration: 120ms !important; }
  .rc-anim-up, .rc-anim-pop { transform: none !important; }
}
```

---

## 1. AppShell

**结构**：`Titlebar (40px)` → `[Sidebar (224px) | Main]`；`Main = Topbar (56px) + Content`。

- Titlebar：`background: var(--color-background-subtle)`，底边 1px `--color-border`；拖拽区 `-webkit-app-region: drag`，内部按钮 `no-drag`。macOS 左侧留 78px 避让红绿灯。
- Sidebar 导航项：高 36px，左右 8px 外边距、10px 内边距，圆角 `--radius-sm`，图标 20px + 8px 间距 + 14px/500 文字。
  - 默认文字 `--color-foreground-secondary`；hover 背景 `--color-background-sunken`（120ms）；active（当前页）背景 `--color-accent-soft`、文字 `--color-accent-soft-foreground`、图标 `weight="fill"`，左侧 3px 蓝条（用 `::before` 圆角 2px）。**切换导航时蓝条用 `layoutId` / FLIP 滑到新项 240ms emphasized，背景与文字 120ms 交叉淡入**；图标在选中瞬间做一次 `scale(.85→1)` 180ms back-out。
  - 焦点：全局 focus-visible。RM: 指示条即时到位，图标不缩放。
- 侧栏底部模型状态条（高 48px）：`CheckCircle` 绿 + “本地模型已就绪”；下载中显示 `ProgressBar` 细条 + 百分比；缺失为 `WarningCircle` 琥珀 + “下载模型”（点击进设置·模型管理）。状态切换时内容 180ms 交叉淡入，图标 `scale(.8→1)` 180ms back-out；就绪的勾做一次 280ms 描边绘制。
- 侧栏顶部录音中状态条（仅录音进行时出现，位于导航上方）：红点呼吸（1600ms）+ `录音中 12:34`（tabular-nums）+ 点击回录音页；背景 `--color-primary-soft`，文字 `--color-primary-soft-foreground`。**出现时 `translateY(-8px)` + opacity 220ms enter（同时导航列表整体下移 180ms `layout` 让位）；结束时 160ms exit 收起**；暂停态红点改空心、呼吸停止、文字变“已暂停 12:34”（120ms 交叉淡入）。RM: 直接显示/收起，红点常亮。
- 快捷键提示用 `--text-xs` + `--color-muted-foreground`，右侧对齐（如 `⌘F`）。
- 语义与键盘：侧边栏 `<nav aria-label="主导航">`，当前项 `aria-current="page"`；Tab 顺序为侧边栏 → 顶栏 → 内容区；`Cmd/Ctrl+1…4` 切换一级页面（输入态不触发）。切页保留各页滚动位置、搜索词、筛选与选中项，返回时不重放列表入场错峰；会议详情按会议 id 记住当前 Tab；无效/已删除会议路由显示 EmptyState（规则见 `MASTER.md` §4.5）。

## 2. Button

变体（`data-variant`）：

| 变体 | 背景 / 文字 / 边框 | 用途 |
|---|---|---|
| `accent` | `--color-accent` / `--color-on-accent` / 无 | 页面主操作：保存、导出、生成纪要、重新生成、测试连接 |
| `record` | `--color-primary` / `--color-on-primary` / 无 | 开始录音、停止录音 |
| `secondary` | `transparent` / `--color-foreground` / 1px `--color-border-control` | 次要操作：取消、重新录入、手动导入 |
| `ghost` | `transparent` / `--color-muted-foreground` / 无 | 图标操作、行内编辑、返回 |
| `danger` | `--color-destructive` / `--color-on-destructive` / 无 | 确认框内不可逆操作、删除会议 |
| `danger-ghost` | `transparent` / `--color-destructive-soft-foreground`（hover 背景 `--color-destructive-soft`） | 列表行内删除入口 |

尺寸（高 / 左右内边距 / 字号 / 圆角 / 图标）：
- `sm` 28 / 10px / 13px / 6px / 16px
- `md` 32 / 12px / 14px / 6px / 16px（默认）
- `lg` 40 / 20px / 14px / 8px / 20px（表单底部主操作、引导页）
- `record-lg` 48 / 24px / 16px / 8px / 20px（录音页开始/结束按钮）

状态：
- hover：背景 `--color-accent-hover` / `--color-primary-hover`；secondary 背景 `--color-background-sunken`；ghost 背景 `--color-background-sunken` + 文字 `--color-foreground`。过渡 120ms。实心按钮 hover 不做位移或发光。
- active：背景 `-active` 色 + `transform: scale(.97) translateY(1px)`（80ms instant）；松开回弹 160ms back-out（`scale(1)`）。RM: 仅颜色变化。
- focus-visible：全局焦点环（2px `--color-ring` + 2px offset）；外环 4px `--color-focus-shadow` 淡入 160ms。
- disabled：`opacity: .45; cursor: not-allowed; pointer-events: none`（保留布局）。
- loading：前置 `SpinnerGap` 旋转（800ms linear，reduced-motion 下静止），文案保留（“正在导出…”），禁用点击，`aria-busy="true"`；图标切换时旧图标 `scale(1→.8)` + fade 120ms，新图标 `scale(.8→1)` 180ms back-out。
- 图标交换（复制 → 勾、播放 ↔ 暂停、显示/隐藏 Key）：180ms opacity + `scale(.8→1)` back-out；按钮本身宽度不变（两图标叠放切换），避免布局跳动。
- 录音按钮专用：开始录音时叠加一次 600ms `rc-ripple` 波纹（`::after`，`--color-primary`，`scale(1→1.6)`，`opacity .35→0`）；录音中按钮不持续脉冲（避免整屏红闪），只由录制圆点呼吸表达。
- 图标按钮 `.btn-icon`：正方形（28/32/40），仅有图标时必须有 `aria-label` 和 tooltip。

规则：一屏一个实心主按钮；录音页的实心按钮只有红色录音控制；破坏性确认框主按钮为 `danger`，默认焦点在“取消/保留”。

## 3. 表单控件

**Field 包装**：label（13px/500，`--color-foreground-secondary`，与控件间距 6px）→ 控件 → 辅助说明或错误（12px/1.4，与控件间距 4px）。label 永远可见，不用 placeholder 代替。必填标记只在非全部必填时出现；可选字段写“（可选）”而非星号。

- **Input**：高 32px（多行场景 `size="lg"` 40px；紧凑搜索 32px），左右 10px，`background: var(--color-surface)`，边框 1px `--color-border-control`，圆角 6px，文字 14px。
  - hover：边框 `--color-foreground-secondary`（120ms）；focus 边框 `--color-accent` + `box-shadow: 0 0 0 3px var(--color-focus-shadow)`（边框 120ms、外环 160ms 淡入）；禁用 `background: var(--color-background-sunken)`、文字 `--color-placeholder`。
  - 错误：边框 `--color-destructive` + 下方红字（图标 `WarningCircle` + 文案）；错误文案 140ms 淡入 + `translateY(-4px→0)`，边框颜色 120ms；不抖动、不改变字段高度（预留 18px 错误行高或平滑展开 140ms）。RM: 仅颜色与文案出现。
  - 前缀/后缀图标 16px，颜色 `--color-muted-foreground`（搜索框前缀 `MagnifyingGlass`、清除按钮 `X`）。
  - API Key 输入：`type="password"` + 右侧显示/隐藏图标按钮（`aria-label="显示 API Key"`，`aria-pressed`）；旁边说明“使用系统安全存储（safeStorage）加密保存，不写入日志”。
- **Textarea**：最小高 96px（提示词编辑 200px，可拖拽垂直调整），内边距 10px，其余同 Input；中文行高 1.6。
- **Select**：外观同 Input，右侧 `CaretDown` 16px（展开时旋转 180° 180ms back-out）；选项列表用 Popover 规范（`--color-surface-raised` + `--shadow-md` + 圆角 8px，选项高 32px，hover `--color-background-sunken`，选中 `--color-accent-soft` + 勾选图标 180ms 绘制）。列表出现：`transform-origin: top` + `scaleY(.96)→1` + opacity 180ms back-out；退出 120ms。
- **Combobox（LLM 供应商）**：搜索输入 + 分组列表。常用供应商（DeepSeek、OpenAI、Anthropic、Google、通义千问、Kimi、智谱）置顶分组“常用”；其余分组“全部供应商”可滚动；每项显示名称 + 小徽标（如“已配置”）。键盘：↑↓ 移动、Enter 选择、Esc 关闭；`role="combobox"` + `aria-expanded` + `aria-activedescendant`。高亮项背景 80ms 过渡，滚动跟随保持高亮项在视口内。
- **Checkbox**：18×18 方框圆角 4px，边框 `--color-border-control`，选中填充 `--color-accent` + 白色勾（勾路径 `stroke-dashoffset` 绘制 160ms）；未选中背景 120ms；标签 14px，整行可点击（高 ≥32px）；按下整行 `scale(.99)` 80ms。用于“实际参会成员”“导出选项”“包含附录”。RM: 勾直接出现。
- **Radio / SegmentedControl**：用于互斥选择（导出格式 `.docx` / `.md` 为 Checkbox；倍速用 SegmentedControl 或 Select：`1× 1.25× 1.5× 2×`）。选中项 `--color-accent-soft` 底 + 蓝字；**SegmentedControl 选中滑块用 `layoutId` 平移 180ms emphasized**，底色 120ms。
- **Switch**：用于即时生效开关（如“减少动效”）。28×16 轨道，圆点 12px（左 2px → 右 14px，位移 200ms back-out），轨道颜色 120ms；按下圆点 `scale(.9)` 80ms。RM: 即时切换。

**校验与错误交互**（完整规则见 `MASTER.md` §8.4）：
- 时机：blur 校验单字段；必填为空在提交时报告；字段首次出错后改为 input 实时复检，修复即清除错误文案、红框与 `aria-invalid`。
- 提交按钮不因表单未通过而预禁用；提交中 loading + 禁用 + `aria-busy="true"`，并做防重复提交。
- 提交失败：单字段错误聚焦该字段；≥2 项错误在表单顶部显示 `ErrorSummary`（`role="alert"`、`tabIndex={-1}`、可链接到字段的条目）并把焦点移到汇总，同时保留字段内联错误；点击汇总项定位并聚焦对应字段。汇总项与内联错误文案一致，重新提交时移除已修复项。
- 错误文案 = 字段名 + 原因 + 修复方法/示例（如“请输入成员姓名。”“请输入以 https:// 开头的地址，例如 https://api.example.com/v1”），不显示原始错误码；错误行预留 18px 高，140ms 淡入上移，不抖动。
- 保存/操作失败保留全部已填值，不 `reset()`；动作级失败用持久 `InlineAlert danger`，不用自动消失的 Toast。
- 有未保存改动的弹窗/抽屉在 `Esc`、遮罩点击或取消时确认“放弃未保存的修改？”。

## 4. StatusBadge 与任务状态

**StatusBadge**：高 20px，圆角 `--radius-full`（或 4px 小方标），左右内边距 8px，12px/500，1px 边框，图标 12–14px。
- `neutral`（待运行/未生成）：底 `--color-background-sunken`，字 `--color-muted-foreground`，图标 `Clock`。
- `info`（队列/待解析）：底 `--color-accent-soft`，字 `--color-accent-soft-foreground`，图标 `Clock` 或 `Waveform`。
- `running`（解析中/生成中/下载中）：底 `--color-accent-soft`，字 `--color-accent-soft-foreground`，图标 `SpinnerGap` 旋转 + 文案“解析中 · 转写”。
- `success`（已完成/已就绪）：底 `--color-success-soft`，字 `--color-success`，边框 `--color-success-border`，图标 `CheckCircle`。
- `warning`（未匹配/样本不足）：底 `--color-warning-soft`，字 `--color-warning`，边框 `--color-warning-border`，图标 `WarningCircle`。
- `danger`（失败/校验失败）：底 `--color-destructive-soft`，字 `--color-destructive-soft-foreground`，边框（red-200 可用 `--color-border` 不合适，用 `color-mix` 或省略边框；字色足够），图标 `XCircle` + 右侧紧随 `重试` 文字按钮。
- 徽标文字永远包含状态词，不只靠颜色。
- **切换动效**：状态变化时旧徽标 opacity 120ms 退出，新徽标 `scale(.92→1)` + opacity 180ms back-out（两徽标叠放交叉淡入，容器宽度用 `layout` 180ms 让位，避免元素跳动）；`running` 的旋转图标 800ms linear；`success` 的勾首次出现时 `stroke-dashoffset` 绘制 280ms（仅一次）；`danger` 图标出现时 `scale(.8→1)` 180ms back-out。RM: 仅交叉淡入，图标不旋转不绘制。

**PipelineStepper**（会议详情 / 解析失败时）：
- 横向三段：`转写 (ASR+VAD)` → `说话人分离` → `声纹匹配`。每段：14px 状态图标 + 12px 标签 + 可选耗时。
- 已完成：`CheckCircle` 绿（勾 280ms 绘制）；运行中：`SpinnerGap` 蓝旋转 800ms + 文案“进行中”，**当前步骤图标外圈做一次 600ms 的 `scale(1→1.25)` + fade 光环**（每进入该阶段一次）；未开始：空心圆 `--color-placeholder`；失败：`XCircle` 红 + **一次 400ms `scale(1→1.12→1)` 脉动**（不循环）+ 该段下方 12px 原因 + 右侧“重试”（从失败段续跑，文案“从‘说话人分离’重试”）。
- 段间 24px 连接线 1px `--color-border-strong`，已完成段为 `--color-success` 并以 `scaleX(0→1)` 320ms emphasized 从左向右填充（按顺序延迟 80ms）。RM: 图标静态、连接线即时变色。

## 5. ProgressBar / InlineAlert / EmptyState / Skeleton

- **ProgressBar**：高 6px（卡片内）/ 4px（侧栏状态条），轨道 `--color-background-sunken`，填充 `--color-accent`（下载/解析），圆角 full；**确定进度**填充用 `transform: scaleX()`，更新 320ms emphasized（高频更新合并到 ≥320ms 一次）；**不确定进度**为 40% 宽滑块 1400ms 往返（`rc-shimmer` 式位移），轨道静止；进行中的确定进度叠一层 1400ms 的低对比微光扫过（`rgba(255,255,255,.25)`，宽 40%），完成即停。必须同时有文字/百分比，`role="progressbar"` + `aria-valuenow/min/max`（不确定时省略 valuenow）。RM: 微光与滑块停止，显示静态条 + 百分比文字，数值变化 250ms 过渡或离散更新。
- **InlineAlert**：底为对应 `-soft`，左 3px 边框用对应状态色，内边距 12×14px，圆角 8px；标题 14px/600 + 正文 13px；右侧可放操作（如“重试”“去设置”）。出现时 opacity + `translateY(-4px→0)` 180ms enter；错误内容就地更新 120ms 交叉淡入，不闪烁。`danger` 用于需要用户处理的动作/表单级错误：`role="alert"`，持久展示到修复或手动关闭（需要时可加手动关闭按钮），不自动消失。
- **EmptyState**：居中，最大宽 420px；24px 图标（`--color-placeholder`）→ h2 18px → 说明 14px `--color-muted-foreground` → 主按钮 `accent`（或 `record` 若下一步是录音）；上下间距 8/8/16px。首次出现时图标 `scale(.9→1)` 200ms back-out、文案 180ms 淡入上移（延迟 40ms）。
- **Skeleton**：仅用于首次加载列表（<300ms 不显示，避免闪烁）；色块 `--color-background-sunken`，圆角 6px；**微光扫过**（内部渐变条 `translateX(-100%→100%)` 1400ms linear 无限循环，不改变布局）；窗口隐藏时 `animation-play-state: paused`；reduced-motion 下为静态色块。加载完成用内容替换，不跳动（保留行高），替换时 140ms 淡入。

## 6. Dialog / ConfirmDialog / Popover / Toast

- **Dialog**：遮罩 `--color-overlay`（淡入 200ms）；面板宽 440px（表单）/ 380px（确认）/ 560px（重新生成带附加要求、编辑文本）；`--color-surface-raised`，圆角 12px，`--shadow-lg`，内边距 24px；标题 h3 16/600 + 关闭图标按钮（右上）；底部操作右对齐，间距 8px。进入：opacity + `translateY(8px→0)` + `scale(.97→1)`，280ms spring-soft（JS 可用 gentle 260/28）；退出 160ms exit `translateY(4px)` + fade，遮罩 160ms fade。连续打开快速关闭时取消旧动画。焦点陷阱 + Esc 关闭 + 返回触发元素（焦点在打开后立即进入，不等动画）。有未保存修改时，Esc/遮罩/关闭/取消先确认“放弃未保存的修改？”，无修改则直接关闭。RM: 仅 opacity 120ms。
- **ConfirmDialog**：用于删除会议、放弃录音。标题写问句（“删除会议《…》？”），正文列后果，主按钮危险红且文案具体（“删除会议”/“放弃录音”），取消按钮在左、默认聚焦（`autoFocus`），不提供“记住选择”。危险按钮 hover 时不做红色发光；确认按钮按下 `scale(.97)`。
- **Popover**：`--color-surface-raised`，圆角 8px，边框 1px `--color-border-strong`，`--shadow-md`，内边距 8px（菜单）/ 12–16px（内容）。`transform-origin` 指向触发元素（上下/左右自动）；进入 `opacity` + `scale(.94→1)` + `translateY(-4px→0)` 200ms back-out（JS 可用 snappy 420/32）；退出 120ms exit `scale(.98)` + fade。用于说话人指认面板、倍速菜单、更多菜单。点外部 / Esc 关闭，焦点归还。RM: 仅 opacity 120ms。
- **Toast**：右下角或底部居中（录音页用底部居中，避开主按钮），宽 ≤ 360px，`--color-surface-raised` + `--shadow-md` + 圆角 8px，内边距 12×14px；左侧状态图标（成功绿勾 280ms 绘制 / 失败红圈 `scale(.8→1)` / 信息蓝）；**进入：`translateX(16px→0)` + opacity 220ms back-out；退出：`translateY(8px)` + fade 160ms；多条堆叠时已有 Toast 用 `layout` 180ms 让位；悬停暂停自动消失计时**；成功/信息 3 秒自动消失；失败不自动消失、仅手动关闭；表单与动作级错误优先就地 `InlineAlert`，不要只靠 Toast 汇报；同屏最多 2 条堆叠间距 8px。`role="status"`（成功/信息）或 `role="alert"`（失败）。RM: 仅 opacity 120ms。

## 7. Tabs（会议详情）

- 横向 tab 栏高 40px，底边 1px `--color-border-strong`；tab 高 40px，内边距 0 16px，14px/500，未选中 `--color-muted-foreground`，hover 文字 `--color-foreground`（120ms）；选中文字 `--color-foreground` + 底部 2px `--color-accent` 指示条。**指示条为单一元素跨 Tab 平移（FLIP / `layoutId`）240ms emphasized**，不做逐个淡入；文字颜色 120ms。
- 三个 tab：`转写全文` / `会议纪要` / `导出`。右侧预留页面级操作（重命名、删除会议菜单）。
- **面板切换**：方向感知——向右切从 `translateX(8px)` + opacity 淡入，向左切从 `-8px`，220ms enter；旧面板 100ms 淡出被替换。切换不重跑列表错峰动画。RM: 指示条即时到位，面板仅 opacity 120ms。
- 键盘：←→ 切换，`role="tablist"` / `role="tab"` / `aria-selected` / `aria-controls`，面板 `role="tabpanel"`。

## 8. AudioPlayerBar（会议详情顶部固定）

- 容器：高 72px，粘性（`position: sticky; top: 0` 于内容滚动容器内），底边 1px `--color-border-strong`，背景 `--color-background`（滚动时保持不透明）。
- 布局：`[播放/暂停 40px] [当前时间 00:12] [进度条 flex] [总时长 45:10] [−15s/快进? 可选] [倍速 Select 1×] [音量 popover 可选]`；间距 12px，左右内边距 24px。
- 播放按钮：圆形 40px，`--color-accent` 底 + 白色 `Play`/`Pause`（fill）；hover 背景 `--color-accent-hover` 120ms；按下 `scale(.94)` 80ms，松开 180ms back-out；图标切换 opacity + `scale(.8→1)` 180ms back-out；focus 环；`aria-label="播放"` / `"暂停"`，`aria-pressed` 不需要（用文案变化）。
- 进度条（ProgressSlider）：高 24px 可点击区，轨道 4px `--color-waveform-idle`，已播 `--color-waveform-active`，圆点 12px（hover 14px，160ms back-out）；已缓冲段可浅色；当前段对应转写区间可叠加刻度（可选）。**播放中填充平滑前进（每帧更新或 100ms linear），拖动时 0ms 跟手；拖动时圆点 `scale(1.25)`、显示时间气泡 120ms 淡入**；松手 seek 完成 180ms 回弹到 1×。时间显示 tabular-nums 12px `--color-muted-foreground`，当前时间 13px `--color-foreground`。倍速切换 Toast/微提示 180ms。
- 播放结束时按钮图标切回 `Play`，进度归位 180ms standard；切换会议时进度归零不做动画（避免长距离倒滑）。RM: 图标直接交换、无缩放，填充随播放离散更新。
- 倍速：`1× / 1.25× / 1.5× / 2×`，用菜单或原生 select，最小宽 64px。
- 无障碍：`<input type="range">` 或 `role="slider"` + `aria-valuemin/max/now/valuetext="12 分 30 秒，共 45 分 10 秒"`；←/→ ±5s，Home/End 首尾（当进度条聚焦时）。
- 音频不可用（文件丢失/损坏）：条内显示 `InlineAlert` 替代，文字“找不到录音文件，可能已被移动或删除”，提供 `定位文件` / `重新关联`（若架构允许）。

## 9. LevelMeter / WaveformBars

- **LevelMeter（录音页实时电平）**：24 根竖条，高 48px（录音控制台中心可 80px），条宽 3px、间距 3px、圆角 2px；颜色 `--color-waveform-recording`（录制）/ `--color-waveform-active`（试音）；按音量映射高度 `scaleY(0.08..1)`，更新用 `requestAnimationFrame`；底轨 `--color-waveform-idle`。**包络平滑：上升（attack）即时跟随，下降（release）每帧向目标衰减 ~250ms 时间常数**，避免指针抖动；峰值保持 800ms 后 160ms 回落（细 1px 顶线可选）；相邻条错开 1 帧采样形成轻微波浪感；暂停时 240ms 内收回到基线；开始录音瞬间触发一次横向扫过的 400ms 高亮。RM: 取消平滑与峰值线，250ms 节流更新，暂停直接归零。
- **WaveformBars（声纹样本回放、播放器装饰）**：静态柱状图由音频峰值预计算（32–64 根），已播放部分 `--color-waveform-active`，未播放 `--color-waveform-idle`；高度 32–56px；颜色切换 120ms；播放时按时间推进，不做逐条跳动。录音样本试听结束后柱状图 180ms 回到全 idle。
- 均为装饰性：`aria-hidden="true"`；父容器提供文字状态（“正在录音，已持续 00:12:34” 放入 `role="status"`，仅在状态切换时更新，不随秒刷新播报）。
- 平直无信号时也不能完全静止到不可辨别：保留 8% 最小高度；循环/持续动画在窗口隐藏时停止 rAF。

## 10. TranscriptList / UtteranceRow

- 容器：`max-width: var(--layout-reading-max)`，内边距上下 16px；段落纵向间距 2px（行内边距 10px 12px）。
- **UtteranceRow** 结构：`[色条 3px · speaker color] [时间戳 12px tabular · muted · 可点击跳转] [SpeakerChip] [文本 16px/1.8]`；编辑按钮/更多操作在 hover 或聚焦时显示（但键盘 Tab 可到达，不隐藏到无法访问）。
  - 默认：透明底，圆角 8px；hover 背景 `--color-background-subtle`。
  - 当前播放段（active）：背景 `--color-accent-soft`，左侧 3px 色条保持说话人色；时间戳变 `--color-accent-soft-foreground`；不改变文字颜色。**切换用 180ms 交叉淡入**（背景与时间戳颜色 180ms），左侧色条 `scaleY(0→1)` 180ms enter（只动 transform，不撑开布局）；不要在段落间做整行位移动画。RM: 高亮即时切换。
  - 被改指认 / 合并的段落：行背景闪 `--color-accent-soft` 800ms 后淡出到常态（一次性）；Chip 内容交叉淡入 240ms + `scale(.92→1)` 200ms back-out。
  - 点击段落空白处：seek 到 `start_ms` 并播放（或保持播放状态）；点击时间戳同效。可点击区域整行，`role="button"` 或 `<button>` 包裹时间戳+文本；键盘 Enter 触发；按下整行背景加深一档 80ms。
  - 未知说话人：Chip 用中性/警告样式（`--color-warning-soft` 底 + `--color-warning` 字）+ 文案“未知说话人 1 · 待指认”，点击打开 SpeakerAssignPopover。
  - 已手动编辑：文本右侧/下方小标签 `已编辑`（12px，`--color-muted-foreground`）；编辑时整行切换为 textarea（14px/1.7，高自适应，高度变化 180ms standard 或即时；工具条 140ms 淡入），操作 `保存`（accent sm）/ `取消`（ghost sm）；`Esc` 取消，`Cmd/Ctrl+Enter` 保存。说明文字“修改仅影响文本，不会改变声纹匹配结果。” 保存后 `已编辑` 标签 180ms 淡入 + 行背景淡闪一次 600ms（`--color-background-subtle`）。
  - 临时姓名：Chip 后有“仅本次”小标签（12px `--color-muted-foreground`）。
- 虚拟化：> 100 段启用虚拟列表（react-window / react-virtual），行高动态测量；跳转定位用 `scrollIntoView({ block: 'center' })`（reduced-motion 用 `behavior: 'auto'`）。
- 相邻同一说话人段落：可选择合并显示（仅当间隔 < 1.5s 且中间无他人）——压缩重复头像与姓名，文本仍按时间戳分段。
- 空/加载：解析中显示 `PipelineStepper` + 占位说明“转写完成后会在这里按时间顺序显示发言段落”；解析失败显示 `InlineAlert` + 重试；无内容（静音/失败）。**不**显示空列表。

## 11. SpeakerChip / SpeakerAssignPopover

- **SpeakerChip**：高 24px，圆角 full，左右内边距 8px，12px/500；`background: var(--speaker-N-bg); color: var(--speaker-N-fg)`；左侧 6px 圆点 `--speaker-N-dot`；内容“张三 · 产品经理”。未知说话人用“未知说话人 1”+ 警告色。可点击时末尾加 `CaretDown` 12px（打开时旋转 180° 180ms back-out），hover 背景加深 120ms；按下 `scale(.96)` 80ms。**指认变化时：圆点颜色 240ms 交叉淡入，Chip 整体 `scale(.92→1)` 200ms back-out，内容文字 120ms 淡入新值**（宽度 180ms 平滑或即时，同行文字不重排跳动可用 pill 固定最小宽）。RM: 仅颜色与文字切换。
- **SpeakerAssignPopover**（宽 320px）：沿用 Popover 动效（origin 指向 Chip，200ms back-out 进入 / 120ms 退出）；面板高度变化（展开“临时姓名”输入或二级列表）用 `height` auto 动画 / `layout` 180ms；选中成员后条目右侧勾 160ms 绘制、面板延时 120ms 关闭以便看见反馈。
  - 标题：“将‘未知说话人 1’指认为”（14/600）+ 当前片段预览（1–2 行省略，13px muted）。
  - 成员单选列表：当前 Team 成员（含岗位），每项 36px 高，可含小提示“有声纹”徽标；选中即生效或底部“确认指认”（accent sm）。建议：点击单项立即生效并关闭，减少步骤；若已有匹配给出“当前自动匹配：张三（相似度 0.82）”。
  - 分隔线 + 区段“其他操作”：`设为临时姓名…`（展开输入框，说明“仅本次会议有效，不写入团队”）；`合并到其他说话人…`（二级列表选择目标 cluster，确认后合并段落并关闭）。
  - 危险操作：`清除指认`（若有），`danger-ghost`。
  - **行为**：指认为 Team 成员后 → 该 cluster `member_id` 更新 + 声纹沉淀（“已将音色加入 张三 的声纹库”Toast）；合并 → 两个 cluster 合并、段落归属更新、不可自动撤销（提供 Toast“已合并，可在审核面板撤销”？MVP 不要求撤销，二次确认即可）。
  - 键盘：`role="dialog"`（非模态 popover），焦点进入首项，Esc 关闭归还。

## 12. VoiceprintEnrollCard（团队管理 → 成员）

- 结构：标题“声纹样本（可选）”+ 说明“朗读下面的文字约 20 秒，帮助系统在会议中自动认出你。”（13px muted）；引导文本块（`--color-background-sunken`，圆角 8px，内边距 12×16px，15px/1.8，含固定朗读文本或“自报姓名与岗位，再说说你最近负责的一件事”）；**LevelMeter** + 计时“00:12 / 建议 15–30 秒”；按钮组：`开始录入`（record-md）/ 录制中 `结束录入` + `取消` / 已录入 `试听` + `重新录入` + `删除样本`。
- 状态：
  - 未录入：显示引导文本 + `开始录入`。
  - 录音中：红点呼吸（1600ms）+ 计时 + 电平（rAF 平滑）+ 环形倒计时进度（SVG `stroke-dashoffset` 线性推进到 30 秒，15 秒处刻度线变绿提示“已达建议时长”）+ `结束录入`；状态切换（待机 → 录音中 → 已录入）时卡片内容 180ms 交叉淡入 + `translateY(4px→0)`；开始瞬间同录音按钮做一次 600ms 波纹。低于 15 秒点击时提示“建议至少录入 15 秒，仍然使用？”；达到 30 秒自动结束并标注“已达建议时长上限”，结束瞬间 `CheckCircle` 勾 280ms 绘制。
  - 已录入：`CheckCircle` + “已录入 1 份样本 · 22 秒 · 2026-12-17” + 试听播放器（简化播放键 + WaveformBars，播放时 120ms 进度过渡、结束 180ms 回 idle）+ 重新录入/删除；样本卡 180ms 淡入上移。
  - 麦克风不可用：`InlineAlert` 警告“未检测到麦克风或无权限。可跳过，会后在会议审核页指认并自动沉淀声纹。” + `重新检测`。
- 隐私说明一行：13px muted “声纹仅保存为向量特征，不保存录音原声。”（与架构一致）
- RM: 关闭呼吸/波纹/倒计时平滑，倒计时环按秒离散更新，状态切换即时。
- 成员表单为 Dialog（宽 440px）或侧抽屉：姓名、岗位（必填），声纹录入（可选，折叠展开）。

## 13. MeetingRow（会议列表）

- 列表容器卡片式行：高 64–72px（长标题可到 2 行），内边距 12×16px，行间 1px `--color-border`，整行可点击进入详情；hover 背景 `--color-background-subtle` 120ms，可点击行 `translateY(-1px)` + `--shadow-xs` 180ms standard（列表行位移 ≤1px；若列表很长可只变背景）。按下背景加深一档 80ms。
- **入场**：列表首次加载 / 切换筛选后，前 6 行错峰进入（每行 `translateY(6px)` + opacity，260ms enter，步长 28ms，上限 280ms）；第 7 行起同时立即显示；滚动、状态徽标刷新、返回页面不重放入场。新增会议行额外做一次 1200ms 的 `--color-accent-soft` 背景淡出高亮。
- **删除**：确认后行 `opacity→0` + 高度收起 200ms exit，下方行 FLIP 180ms 补位；`重试` 按钮点击后图标进入 800ms 旋转 loading，徽标 180ms 交叉淡入到“解析中”。
- 录音中的会议：红色呼吸点（1600ms）+ “录音中 12:34”徽标（tabular-nums）；点击进入录音页或详情。状态徽标切换按 §4 徽标动效（旧淡出、新 `scale(.92→1)`）。
- 右侧 `⋯` 菜单：Popover 规范，行内菜单 origin 指向按钮。
- RM: 取消错峰与位移（同时 opacity 120ms 出现），删除直接移除，徽标即时切换。
- 列：`标题（14px/500，单行省略 + title/tooltip）` / `Team 名 · 日期时间（12–13px muted）` / `时长（tabular）` / `解析状态徽标` / `纪要状态徽标` / 右侧 `⋯` 更多菜单（重命名、删除）。
- 录音中的会议：红色呼吸点 + “录音中 12:34”徽标；即使未解析也可点击进入查看（播放可用）。
- 失败行：`danger` 徽标 + 行内 `重试` sm 按钮（不打开详情即可重试）。
- 选中/打开中的行：背景 `--color-accent-soft`，左侧 3px 蓝条。

## 14. MinutesView（会议纪要）

- 阅读排版：h2 18/600 分节标题（对应模板的 6 个部分），正文 16px/1.8，`max-width: 760px`；列表缩进 20px；表格（待办事项：事项 / 负责人 / 截止时间）用 1px `--color-border-strong` 行线，表头 12px/500 muted，单元格 14px，内边距 8×12px；待办可无复选框（只读）。
- 流式生成中：顶部显示 `StatusBadge running` “生成中 · 模型名”（文字带 1400ms 低对比微光扫过）+ 右侧 `停止生成` ghost 按钮；文本尾部 2px×1em 蓝色光标（`--color-accent`，`steps(2)` 1s 闪烁）；新出现的小节标题 160ms 淡入上移 4px；已生成内容保持可滚动，仅当用户距底部 ≤24px 时自动跟随；失败时保留已有文本片段 + `InlineAlert danger`“生成中断：网络超时” + `重新生成`。停止生成时光标消失 120ms fade，徽标切为 neutral “已停止”。
- 页头操作：`重新生成`（secondary，打开 Dialog：可选输入附加要求 + “重新生成” accent；说明“将覆盖当前纪要”）；点击后按钮图标旋转 loading，当前纪要用 180ms opacity + `translateY(4px)` 下沉淡出占位，避免布局突跳 / `生成中` 骨架微光；新纪要到齐后内容 180ms 淡入。`复制 Markdown` 20px 下，复制成功图标切为勾 180ms back-out。
- 未生成：空状态“解析完成后会自动生成会议纪要” + 若解析已完成但未生成则 `生成纪要` accent。
- 自定义提示词生效时，页脚 12px muted 提示“使用自定义提示词生成”。
- RM: 关闭光标闪烁与微光（光标常亮、徽标静态），内容淡入改为 120ms 或即时。

## 15. ProviderConfigCard / ModelCard（设置）

- **ProviderConfigCard**：保存的供应商配置列表项（高 ~72px）：供应商名 + 模型名（14/500 + 13 muted）+ 右侧 `当前使用` 徽标（success）或 `设为当前` secondary sm + `编辑`/`删除` ghost icon。当前使用的卡片左侧 3px 蓝条 + `--color-accent-soft`/边框高亮。
- 表单区（选择供应商后）：
  - 供应商 Combobox（含搜索、常用置顶、自定义 OpenAI 兼容入口在列表底部）。
  - API Key Input（password + 显隐），下方说明 safeStorage。
  - 模型 Select：选项显示模型名 + 上下文窗口等元信息（12px muted，如“128K 上下文”）。
  - 自定义入口时额外字段：Base URL（必填，https 校验）、模型名（手填）。
  - 底部操作：`测试连接`（secondary，loading 态 + 结果行内反馈：绿勾“连接成功 · 1.2s” / 红叉“Key 无效或余额不足（401）”）、`保存`（accent）。
- **ModelCard**：模型名称 + 用途标签（VAD / ASR / 说话人分离 / 声纹）+ 大小 + 状态：
  - 已就绪：`CheckCircle` 绿 + “已就绪 · 校验通过” + `重新校验` ghost。
  - 缺失：`下载` accent sm（主入口）或 `手动导入` secondary sm。
  - 下载中：ProgressBar（填充 320ms emphasized + 1400ms 微光）+ “128 MB / 460 MB · 2.1 MB/s” + `暂停`/`取消` ghost；失败显示原因 + `重试`（图标 hover 旋转 90°）。
  - 校验失败：`danger` 徽标 + “校验和不匹配，文件可能损坏” + `重新下载`。
  - 状态切换用 180ms 交叉淡入 + 图标 `scale(.8→1)` back-out；下载完成时 `CheckCircle` 勾 280ms 绘制一次；`重新校验` 时图标旋转 loading。
- 镜像设置：Input（URL，说明“留空使用默认源”）+ `应用`；保存后影响后续下载，不影响已安装模型。
- “测试连接”结果：成功/失败文案 140ms 淡入 + 图标 `scale(.8→1)` 180ms back-out；失败时不抖动、不闪烁，红色文案已足够。
- 设置页主体首次进入：各卡片 180ms 淡入（不做错峰）。
- RM: 进度与状态即时更新，图标不旋转不绘制。

## 16. 复制与日期工具约定

- 省略号：单行 `text-overflow: ellipsis` + 原生 `title` 或 tooltip 显示全文；两行标题用 `-webkit-line-clamp: 2`。
- 相对时间（“3 小时前”）可用于列表次要信息，但完整时间必须可获取（hover tooltip 或副标题）；会议标题默认 `Team 名 - 2026-12-17 14:30`。
- 数值单位与空格：`15~30 秒`、`16kHz`、`1,234 字`；模型名与英文术语保持原样（DeepSeek、ASR、VAD）。
