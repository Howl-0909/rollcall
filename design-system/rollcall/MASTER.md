# Rollcall 设计系统 · MASTER

> **使用顺序**：先读本文件 → 做具体页面前检查 `pages/<page>.md`（存在则其规则覆盖本文件）→ 组件细节查 `components.md` → 取色/取值只用 `tokens.css`（或 `tokens.json`）。
>
> **生成依据**：`ui-ux-pro-max` v2.15.0（2026-12-17）
> - 产品类型匹配：**Voice Recorder & Memo**（语音录音、转写、麦克风、会议记录）
> - 主风格：**Minimalism & Swiss Style + AI-Native UI**；次风格：Flat Design、Dark Mode (OLED)
> - 色板：**Recording red + waveform blue**（Primary `#DC2626` / Accent `#2563EB`）
> - 字体：**Plus Jakarta Sans**（拉丁与数字）+ 中文系统字体回退
> - 设计刻度：Variance 3/10（克制、居中）· Motion 6/10（Standard：反馈 / 空间 / 状态动效，含入场错峰、弹性浮层、共享指示条）· Density 7/10（信息密度偏高、桌面端）
>
> **针对桌面端的取舍**（相对检索原始输出）：
> 1. 检索附带的 "Product Demo + Features / Scroll Reveal" 属于营销落地页模式，桌面应用**不采用**；改为 App Shell 布局与状态动效规范（§4、§5）。
> 2. 焦点环 `--color-ring` 由红改为蓝 `#2563EB`，避免焦点态被误读为错误/录音态；红色仍用于录音与危险操作。
> 3. 补充 Dark 模式语义色、8 色说话人标签、控件边界色（满足 3:1 非文本对比度）。
> 4. 桌面应用窗口最小 1024×700，不做 375/768 移动端断点；触控 44px 规则以 WCAG 2.5.8 的 24×24 最小目标 + 桌面实际 28–40px 控件高度替代。
> 5. 应用离线运行：**不引用 Google Fonts CDN**，字体需本地打包。

---

## 1. 设计方向：安静的录音室（Quiet Studio）

Rollcall 是会议现场的工具：录制时它要安静、可信、状态一目了然；复盘时它是一张可长时间阅读的“纸”。界面由大量中性画布 + **两个信号色**构成：

| 信号色 | 含义 | 用在哪 | 不用在哪 |
|---|---|---|---|
| **录制红** `#DC2626` | 现场 / 录制 / 危险 | 开始录音、录制中指示、暂停态提示、停止录音、删除、错误 | 普通确认按钮、链接、选中态、装饰 |
| **波形蓝** `#2563EB` | 操作 / 回放 / AI | 确认与保存、导出、生成纪要、链接、选中导航、播放进度、波形、AI 流式光标、焦点环 | 录音按钮、删除操作 |

五条原则：

1. **状态先于装饰**：每个异步对象（录音、解析任务、纪要生成、模型下载）都有明确、持久、可恢复的状态展示（待运行 → 运行中 → 完成/失败），失败必给原因 + 重试。
2. **内容是主角**：转写与纪要使用 16px / 1.8 行高、760px 阅读列宽；控件退到画布之上，不用大面积色块和阴影抢注意力。
3. **一屏一个焦点色**：录音页只有红，复盘页只有蓝；同屏不同时出现两个强色主按钮。
4. **桌面优先、键盘可达**：每个操作有快捷键或键盘路径，焦点环始终可见；信息密度按桌面端设计（14px 基准、32px 控件）。
5. **动效有节奏地表达因果**：反馈（按压、勾选）、空间（从哪弹出、往哪切换、谁让位）、状态（录制中、流式生成、完成）——三类动效都绑定用户操作或状态变化；允许入场错峰、弹性浮层与共享指示条，循环动效只出现在“进行中”的状态上，状态结束即停。

**语气**：中文界面，专业、简短、动词开头。按钮写“开始录音 / 暂停 / 结束录音 / 删除会议”，不写“确定 / 提交”。错误说明“发生了什么 + 怎么办”。不卖萌、不感叹号堆叠。

---

## 2. 颜色系统

所有颜色只通过 `tokens.css` 的语义变量使用（`--color-*`），组件内禁止出现 hex。

### 2.1 语义色（Light / Dark）

| 语义 | Token | Light | Dark | 用途 |
|---|---|---|---|---|
| 画布 | `--color-background` | `#FFFFFF` | `#0B1120` | 主内容区 |
| 次级画布 | `--color-background-subtle` | `#F8FAFC` | `#0F172A` | 侧边栏、标题栏 |
| 凹陷底 | `--color-background-sunken` | `#F1F5F9` | `#080D18` | 轨道、输入槽、代码块 |
| 卡片 | `--color-surface` | `#FFFFFF` | `#111A2C` | 卡片、列表容器 |
| 浮层 | `--color-surface-raised` | `#FFFFFF` | `#18233A` | 下拉、气泡、弹窗 |
| 主文字 | `--color-foreground` | `#0F172A` | `#F1F5F9` | 正文、标题（17.8:1 / 17.2:1） |
| 次文字 | `--color-foreground-secondary` | `#334155` | `#CBD5E1` | 卡片正文、表单值 |
| 弱文字 | `--color-muted-foreground` | `#475569` | `#94A3B8` | 元信息、辅助说明（≥6.7:1） |
| 占位符 | `--color-placeholder` | `#64748B` | `#8A99AE` | 输入占位、禁用文字 |
| 发丝线 | `--color-border` | `#FAE4E4` | `#263248` | 装饰性分隔、卡片描边 |
| 强分隔 | `--color-border-strong` | `#CBD5E1` | `#3B4B66` | 列表行分隔、hover 描边 |
| 控件边界 | `--color-border-control` | `#7C8BA1` | `#64748B` | 输入框、复选框、下拉（≥3:1） |
| 录制红 | `--color-primary` | `#DC2626` | `#DC2626` | 录音按钮、录制中、危险 |
| 红-悬停/激活 | `--color-primary-hover` / `-active` | `#B91C1C` / `#991B1B` | 同左 | |
| 红-浅底 | `--color-primary-soft` / `-foreground` | `#FEF2F2` / `#B91C1C` | `#2E1418` / `#FCA5A5` | 录制中横幅、错误提示、未知说话人 |
| 波形蓝 | `--color-accent` | `#2563EB` | `#2563EB` | 主操作按钮、选中、进度 |
| 蓝-悬停/激活 | `--color-accent-hover` / `-active` | `#1D4ED8` / `#1E40AF` | 同左 | |
| 蓝-浅底 | `--color-accent-soft` / `-foreground` | `#EFF6FF` / `#1D4ED8` | `#16233F` / `#93C5FD` | 当前段落高亮、信息提示、选中行 |
| 链接 | `--color-link` | `#1D4ED8` | `#93C5FD` | 文字链接 |
| 焦点环 | `--color-ring` | `#2563EB` | `#60A5FA` | 所有可交互元素 focus-visible |
| 成功 | `--color-success` / `-soft` | `#15803D` / `#F0FDF4` | `#86EFAC` / `#0F2A1E` | 解析完成、已匹配、连接成功 |
| 警告 | `--color-warning` / `-soft` | `#B45309` / `#FFFBEB` | `#FCD34D` / `#2B210B` | 未匹配、降级、待处理 |
| 危险 | `--color-destructive` / `-soft` | `#DC2626` / `#FEF2F2` | `#DC2626` / `#2E1418` | 删除、失败、丢弃录音 |
| 遮罩 | `--color-overlay` | `rgba(15,23,42,.48)` | `rgba(2,6,23,.64)` | 弹窗背景 |
| 波形空闲/活动/录制 | `--color-waveform-idle/active/recording` | `#CBD5E1` / `#2563EB` / `#DC2626` | `#3B4B66` / `#60A5FA` / `#F87171` | 电平条、播放波形 |

> 录制红与危险红同值：靠**图标 + 文案 + 位置**区分（麦克风/红色实心圆 = 录音；垃圾桶 = 删除），不得只靠颜色。

### 2.2 说话人标签色（8 色）

用于发言人徽标、时间轴左侧色条、审核面板。**姓名/岗位/首字永远是主要标识**，颜色只是辅助；8 色用尽后循环，并保留数字后缀（如“未知说话人 9”）。

| # | 名称 | Light bg / fg / dot | Dark bg / fg / dot |
|---|---|---|---|
| 1 | blue | `#EFF6FF` / `#1D4ED8` / `#2563EB` | `#16233F` / `#93C5FD` / `#60A5FA` |
| 2 | teal | `#F0FDFA` / `#0F766E` / `#0D9488` | `#0E2A2A` / `#5EEAD4` / `#2DD4BF` |
| 3 | violet | `#F5F3FF` / `#6D28D9` / `#7C3AED` | `#241B3F` / `#C4B5FD` / `#A78BFA` |
| 4 | amber | `#FFFBEB` / `#B45309` / `#D97706` | `#2B210B` / `#FCD34D` / `#FBBF24` |
| 5 | rose | `#FFF1F2` / `#BE123C` / `#E11D48` | `#33141D` / `#FDA4AF` / `#FB7185` |
| 6 | emerald | `#ECFDF5` / `#047857` / `#059669` | `#0F2A1E` / `#86EFAC` / `#34D399` |
| 7 | indigo | `#EEF2FF` / `#4338CA` / `#4F46E5` | `#1E1F4B` / `#A5B4FC` / `#818CF8` |
| 8 | cyan | `#ECFEFF` / `#0E7490` / `#0891B2` | `#0D2830` / `#67E8F9` / `#22D3EE` |

CSS 变量：`--speaker-{1..8}-bg` / `-fg` / `-dot`（暗色随 `[data-theme="dark"]` 自动切换）。说话人色按 `cluster_label` / cluster id 稳定分配，同一场会议内不变。

### 2.3 使用规则

- **主按钮选色**：页面唯一主操作 = 蓝（`.btn-accent`，如“保存”“导出”“生成纪要”）；录音控制 = 红（`.btn-record`）。同一对话框内最多一个实心按钮。
- 失败/错误用 `destructive` 语义 + 图标；成功仅用绿色小图标/徽标，不用大块绿色。
- 禁止：渐变背景、纯黑 `#000` 大面积、彩色阴影、半透明文字（如 `rgba(0,0,0,.4)`）、只靠颜色表达状态。
- 深色模式不是简单反色：深色下强调文字变浅（链接 `#93C5FD`、成功 `#86EFAC`），填充按钮保持 `#2563EB` + 白字（5.17:1）。

### 2.4 对比度（已校验）

| 组合 | 比值 | 结论 |
|---|---|---|
| 主文字 on 背景（Light / Dark） | 17.85 / 17.19 | AAA |
| 弱文字 on 卡片（Light / Dark） | 7.58 / 6.78 | AA+ |
| 白字 on 蓝 `#2563EB` / 红 `#DC2626` | 5.17 / 4.83 | AA |
| 浅底语义文字（蓝/红/绿/琥珀，Light） | 6.16 / 5.91 / 4.79 / 4.84 | AA |
| 控件边界 on 画布/卡片（Light `#7C8BA1` / Dark `#64748B`） | 3.46–4.76 / 3.29–3.96 | ≥3:1 UI |
| 说话人 fg on bg（8 色，Light / Dark） | ≥4.84 / ≥7.79 | AA |

发丝线 `--color-border`（1.2:1）只做装饰性分隔，不得作为控件或唯一分组依据。

### 2.5 主题切换与暗色实现（Electron）

- **偏好模型**：`appearance: 'system' | 'light' | 'dark'`，默认 `system`，持久化在本地 SQLite 设置项。渲染进程**只消费解析后的结果**并写入 `<html data-theme="light" | "dark">`；CSS 中不写 `prefers-color-scheme` 媒体查询（只保留 `tokens.css` 里的两套语义值和 `color-scheme` 声明），避免 CSS 与 JS 两套来源不一致。
- **单一数据流**：
  1. 渲染进程切换主题 → preload 类型化 IPC（`settings:setAppearance`）→ 主进程保存偏好并设置 `nativeTheme.themeSource = preference`。
  2. 主进程解析当前主题 `nativeTheme.shouldUseDarkColors ? 'dark' : 'light'`，通过 IPC 广播 `theme:resolved` 给所有窗口。
  3. 渲染进程收到后只做 `document.documentElement.dataset.theme = theme`；启动时在首帧前由 preload 注入初始值，避免浅色闪屏。
  4. `appearance === 'system'` 时监听 `nativeTheme.on('updated')`，系统主题变化或定时切换时重新解析并广播。`BrowserWindow` 的 `backgroundColor` 按解析主题设置（`#FFFFFF` / `#0B1120`），窗口 `show: false` + `ready-to-show` 后再显示。
- **主题切换**：`data-theme` 即时生效，**不做整页颜色过渡**（根元素与组件不写全局长 `transition`）；只有主题选择控件自身（SegmentedControl 滑块 180ms emphasized）做过渡。
- **原生元素**：`tokens.css` 已在两套主题中声明 `color-scheme`，滚动条、下拉、系统菜单自动跟随；仍需自查原生 `select`、日期选择、滚动条在暗色下的可读性。
- **暗色验收（每次新增组件/页面必查）**：
  - 不使用“反色”，只用 §2.1 的 Dark 列语义值；暗色层级靠 `--color-surface` / `--color-surface-raised` / `--color-background-sunken`，不靠加重阴影区分。
  - 分隔线与控件边界在两主题都可见：装饰分隔用 `--color-border`，可交互边界必须 `--color-border-control`（≥3:1）。
  - hover / focus-visible / active / disabled 在暗色下逐态检查，不得只在浅色下定义状态。
  - 模态/抽屉遮罩与真实背景叠加后测量前景对比度；`--color-overlay` 的暗色值 `rgba(2,6,23,.64)` 已按深色画布调整，不得在组件内另写遮罩透明度。
  - 错误/成功/警告文字在暗色 `-soft` 底上 ≥4.5:1（统一用 §2.1 中各自的 `-foreground` 语义色，不临时用 `--color-destructive` 压深色底）。
  - 切换 `data-theme` 后无残留内联 hex；canvas / 波形重绘时从当前 token 读取颜色，不得缓存浅色值。

---

## 3. 字体系统

### 3.1 字体族

```css
--font-sans: "Plus Jakarta Sans", "PingFang SC", "Microsoft YaHei UI",
  "Microsoft YaHei", "Noto Sans SC", "Segoe UI", system-ui, -apple-system, sans-serif;
--font-mono: "JetBrains Mono", "SF Mono", ui-monospace, "Cascadia Mono", Consolas, monospace;
```

- **拉丁字母与数字**：Plus Jakarta Sans（400/500/600/700，SIL OFL）。用 `@fontsource-variable/plus-jakarta-sans` 或自托管 woff2 打进应用包，**不联网加载**。
- **中文**：回退系统字体（macOS PingFang SC、Windows Microsoft YaHei UI）。不额外打包 Noto Sans SC（体积大）；若设计稿需要三端一致，可子集化后自托管。
- **等宽**：用于模型名、API 路径、日志片段；时间戳不用等宽字体，用 `font-variant-numeric: tabular-nums`。
- 中文正文 `letter-spacing: 0`；只有纯拉丁全大写小标签才用 `letter-spacing: 0.04em`，中文标题不做加字距。

### 3.2 字号阶梯

| Token | 字号 / 行高 / 字重 | 用途 |
|---|---|---|
| `--text-timer` | 40 / 1.1 / 600 · tabular | 录音计时器、通话大计时 |
| `--text-display` | 28 / 1.25 / 600 | 引导页、空状态大标题 |
| `--text-h1` | 22 / 1.35 / 600 | 页面标题（会议标题、设置标题） |
| `--text-h2` | 18 / 1.4 / 600 | 区块标题（“发言段落”“模型管理”） |
| `--text-h3` | 16 / 1.45 / 600 | 卡片 / 弹窗标题 |
| `--text-body` | 14 / 1.6 / 400 | 界面默认正文、表单、列表 |
| `--text-body-lg` | 16 / 1.8 / 400 | 转写正文、纪要正文（阅读区） |
| `--text-sm` | 13 / 1.5 / 400 | 辅助说明、表单提示、次要元信息 |
| `--text-xs` | 12 / 1.4 / 500 | 徽标、时间戳、表头、快捷键提示 |

规则：
- 阅读区（转写/纪要）每行中文约 34–40 字：`max-width: var(--layout-reading-max)`（760px）。
- 段落间距 12–16px；纪要标题与正文间距 8px；长文本左对齐，不两端对齐。
- 时间格式：播放器/转写时间戳 `mm:ss`（超 1 小时 `h:mm:ss`），持续时长 `45 秒` / `12 分 30 秒` / `1 小时 5 分`，日期 `2026-12-17 14:30`。所有数字用 `font-variant-numeric: tabular-nums`。
- 最小正文 12px 仅限徽标/辅助标签；任何可读句子 ≥13px，阅读区 ≥16px。

---

## 4. 空间、布局与质感

### 4.1 间距与圆角

4px 基准：`--space-1..16` = 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64。
常用：控件内边距 8–12px，卡片 16–24px，区块间距 24–32px，页面边距 32×24px。

圆角：`xs 4`（徽标）· `sm 6`（按钮/输入）· `md 8`（卡片/列表项）· `lg 12`（弹窗/浮层）· `xl 16`（引导卡片）· `full`（药丸、录制点）。

### 4.2 阴影与描边

瑞士风格优先**描边 + 层级色**，阴影只用于浮层：
- 卡片：`--color-border` 1px 描边，无阴影或 `--shadow-xs`。
- 下拉/气泡：`--shadow-md` + 发丝线；弹窗：`--shadow-lg` + 遮罩。
- hover 不改变布局（不缩放、不位移超过 1px）；卡片 hover 仅描边变 `--color-border-strong` 或背景微变。

### 4.3 App Shell

```
┌───────────────────────────────────────────────────────────────────────┐
│ ● ● ●   标题栏 40px（可拖拽区 -webkit-app-region: drag）              │
├──────────────┬────────────────────────────────────────────────────────┤
│ 侧边栏 224px  │  顶栏 56px：页面标题 · 主操作（右侧）                  │
│ (subtle 底)   ├────────────────────────────────────────────────────────┤
│  ● 录音       │                                                        │
│  ◎ 会议       │  内容区 padding 32×24，内容最大宽 1120px                │
│  ◉ 团队       │  阅读列 760px；会议详情 ≥1280px 可加 288px 右审核栏      │
│  ⚙ 设置       │                                                        │
│              │                                                        │
│ [模型状态]    │                                                        │
└──────────────┴────────────────────────────────────────────────────────┘
```

- 窗口：默认 1280×820，最小 1024×700；macOS 标题栏红绿灯左侧留 78px，Windows 使用系统标题栏或自绘 40px 标题栏（无红绿灯）。
- 侧边栏：宽 224px，`--color-background-subtle`，右侧 1px `--color-border`；导航项高 36px、圆角 6px、图标 20px + 文字 14px；选中项 `--color-accent-soft` 底 + `--color-accent-soft-foreground` 字 + 左侧 3px 蓝色指示条。底部固定模型状态条（已就绪 / 下载中 x% / 缺失）。
- 顶栏：高 56px，左侧页面标题（h1 22px），右侧页面级主操作；底边 1px `--color-border-strong` 或无线仅留白。
- 内容区：左右 32px、上下 24px；宽度超过 1120px 居中。
- 窄窗（1024–1199px）：会议详情右审核栏折叠为抽屉；侧边栏保持 224px 不隐藏（桌面端不做底部导航）。
- 全屏录音不切页：录音开始后，侧边栏顶部出现“● 录音中 12:34”持久状态条，点击回到录音页。

### 4.4 断点（桌面）

断点以**窗口内容宽度（viewport）**为准。CSS `@media` 不能引用 CSS 变量，媒体查询按下列数值书写，与 `tokens.css` 的 `--breakpoint-compact / -default / -wide` 保持一致；JS 布局判断用 `matchMedia('(min-width: 1200px)')` 对应同一数值。

| 范围 | 调整 |
|---|---|
| 1024–1199（compact） | 会议详情隐藏右审核栏（288px），顶栏 `Users` 按钮打开右侧抽屉（宽 `--layout-drawer-w` = 360px）；列表隐藏次要列（时长/Team 压缩为一行元信息）；内容区左右边距可收至 24px（`--space-6`） |
| 1200–1439（default） | 默认布局：侧栏 224px + 内容 + 会议详情右审核栏 288px 常驻 |
| ≥1440（wide） | 内容区最大宽 1120px（`--layout-content-max`）居中；阅读列保持 760px（`--layout-reading-max`）不拉伸 |

实现约束：
- 窗口最小 1024×700 由 `BrowserWindow` 的 `minWidth / minHeight` 阻止；**不写** ≤1023px 的响应式分支，不做侧栏折叠图标态、底部导航或移动端适配。
- 右侧审核抽屉：`--color-surface-raised` 底 + 左侧 1px `--color-border-strong`，遮罩 `--color-overlay`，`translateX` 进入见 §5.2；`Esc`、遮罩点击、关闭按钮均可关闭，关闭后焦点归还 `Users` 触发按钮。
- 固定 chrome 预留空间：粘性 `AudioPlayerBar` 高 `--layout-player-h`（72px），滚动容器写 `scroll-padding-top: var(--layout-player-h)`，保证键盘焦点不被遮挡；内容区底部留 24px 防最后一行被遮挡；z-index 只用 `--z-*` 令牌。
- 禁止嵌套滚动：主内容区是唯一纵向滚动容器；转写虚拟列表与外层共用同一滚动器（若必须内层滚动，滚轮与焦点不得互相劫持）。
- 验收尺寸：1024×700、1199×700、1200×820、1440×900 四档均无横向滚动、无文本溢出、无操作按钮被挤出视口（放不下的行内操作收进 `⋯` 菜单）。

### 4.5 导航与状态保持

- **层级**：一级导航只有侧边栏 4 项（`录音` / `会议` / `团队` / `设置`），图标 + 文字（禁止纯图标导航）；页面内二级切换用 Tabs / SegmentedControl（会议详情 `转写全文 / 会议纪要 / 导出`、设置二级分区）；团队列表与成员右栏为页内二级导航（分别用 `aria-label` 区分，不进入侧边栏）。
- **语义与焦点**：侧边栏 `<nav aria-label="主导航">`，内容区 `<main>`；当前项 `aria-current="page"`（视觉：`--color-accent-soft` 底 + 蓝字 + 3px 左条 + 图标 `fill`）；Tab 顺序 = 侧边栏从上到下 → 顶栏操作 → 内容区；弹窗/抽屉/浮层打开时焦点移入并限制在内部，关闭归还触发元素（见 `components.md` §6）。
- **快捷键**：`Cmd/Ctrl+1` 录音、`2` 会议、`3` 团队、`4` 设置；输入框聚焦时不触发。
- **状态保持（返回不丢上下文）**：
  - 切页不重建整棵页面：会议列表保留滚动位置、搜索词、筛选/排序；返回列表时原滚动项仍在视口内不跳动，不重放列表入场错峰。
  - 会议详情按会议 id 记住当前 Tab 与各面板滚动位置（会话内）；再次进入同一会议恢复 Tab。
  - 团队页保留当前选中团队；设置页保留当前二级分区。
  - 打开/关闭抽屉与弹窗不改变主内容滚动位置；关闭后焦点回到触发按钮。
  - 应用重启恢复上次所在页面与打开中的会议；解析/纪要内容始终以 SQLite 状态重新渲染，不依赖内存快照。
- **深链**：路由用内存/URL hash 表示（`#/meetings/:id` 等），供托盘/系统通知点击直接定位会议；所有一级页面与单场会议详情可路由，不依赖“必须从列表点进去”。
- **失效路由**：会议已删除或路径不存在时显示 EmptyState（“会议不存在或已删除” + `返回会议列表`），不留空白页。

---

## 5. 动效（Motion 6/10 · Standard）

Rollcall 的动效分三种角色，任何动画都必须能回答“它在解释什么”：

- **反馈**：按压、hover、focus、勾选、复制成功 —— 80–180ms，告诉用户“收到了”。
- **空间**：浮层从哪弹出、Tab 往哪切、列表项出现 / 消失 / 让位 —— 180–320ms，交代层级与方向。
- **状态**：录制中、解析中、流式生成、下载、完成 / 失败 —— 持续到状态结束，告诉用户“正在发生什么”。

边界：不做滚动揭示、视差、自动轮播、磁吸光标等营销页动效；循环动效只允许出现在“进行中”的状态上（录制、解析、生成、下载、骨架加载），状态结束即停止。所有动效必须可按 §5.5 降级。

### 5.1 时长、缓动与弹簧

| 时长 Token | 值 | 典型场景 |
|---|---|---|
| `--duration-instant` | 80ms | 按压 scale / 下压、开关按下 |
| `--duration-fast` | 120ms | hover / focus 颜色、边框、Toast 淡出 |
| `--duration-base` | 180ms | 行高亮、徽标切换、图标交换、Chip 弹出、FLIP 让位 |
| `--duration-moderate` | 240ms | 气泡、菜单、Tab 指示条、Toast 进入、页面转场（短） |
| `--duration-slow` | 320ms | 对话框、抽屉、进度填充 |
| `--duration-slower` | 420ms | 上限：大面板进入；不再更长 |
| `--duration-stagger-step` | 28ms | 列表入场错峰步长（最多 6 项，总延迟 ≤280ms） |
| `--duration-cursor` | 1000ms | 流式光标闪烁周期 |
| `--duration-shimmer` | 1400ms | 骨架 / 不确定进度 / 思考态微光周期 |
| `--duration-pulse` | 1600ms | 录制红点呼吸周期 |
| `--duration-ripple` | 600ms | 开始录音时的一次性波纹 |

| 缓动 | Token | 曲线 | 用在 |
|---|---|---|---|
| Standard | `--ease-standard` | `cubic-bezier(.2,0,0,1)` | 大部分位移、颜色、重排 |
| Enter | `--ease-enter` | `cubic-bezier(0,0,.2,1)` | 元素进入 |
| Exit | `--ease-exit` | `cubic-bezier(.4,0,1,1)` | 元素退出（时长取进入的 60–70%） |
| Emphasized | `--ease-emphasized` | `cubic-bezier(.65,0,.35,1)` | 指示条滑动、抽屉、进度填充 |
| Back-out | `--ease-back-out` | `cubic-bezier(.34,1.56,.64,1)` | 轻回弹 ≈ `back.out(1.4)`：Chip、徽标、Toast、勾选、松开按压 |
| Spring-soft | `--ease-spring-soft` | `cubic-bezier(.22,1.2,.36,1)` | 克制弹性：对话框、抽屉（CSS 近似） |
| Linear | `--ease-linear` | `linear` | Spinner 旋转、微光扫过、不确定进度滑块 |

弹簧参数（JS 动画 / Web Animations / `motion` 使用；CSS 用上表近似曲线）：

| 名称 | stiffness / damping | 用在 |
|---|---|---|
| snappy | 420 / 32 | 气泡、菜单、Toast、Chip 弹出 |
| gentle | 260 / 28 | 对话框、抽屉 |
| bouncy | 520 / 22 | 勾选完成、徽标更新、测试连接结果图标 |

位移与缩放：`--motion-distance-xs/sm/md/lg/xl` = 4 / 8 / 12 / 20 / 32px；`--motion-scale-press` 0.97；`--motion-scale-pop` 0.94；`--motion-scale-chip` 0.92。

### 5.2 编排模式

**A. 按压与悬停（反馈）**
- **按钮**：hover 背景色 120ms；active `scale(.97)` + `translateY(1px)` 80ms；松开回弹 160ms back-out。disabled 不做动画。
- **卡片 / 列表行**：hover 背景 120ms；可点击卡片 `translateY(-2px)` + `--shadow-xs → --shadow-sm` 180ms standard（位移 ≤2px，不缩放，不改变布局）；列表行只变背景，不位移。
- **图标按钮**：hover 背景 120ms；播放 / 暂停图标切换 opacity + `scale(.8→1)` 180ms back-out；重试图标 hover 旋转 90° 180ms back-out；复制成功图标切为勾 180ms back-out。
- **输入框**：focus 边框颜色 120ms + 3px 外环淡入 160ms；错误文案 140ms 淡入 + `translateY(-4px→0)`，**不抖动**。
- **Checkbox**：勾选路径 `stroke-dashoffset` 绘制 160ms；**Switch**：滑块位移 200ms back-out，轨道颜色 120ms；**Radio / SegmentedControl**：选中滑块用 `layout` 180ms emphasized。

**B. 浮层与对话框（空间）**
- **Popover / 菜单 / Combobox 列表**：`transform-origin` 对准触发元素；`opacity 0→1` + `scale(.94→1)` + `translateY(-4px→0)`，200ms back-out（≈ snappy）；退出 120ms exit `scale(.98)` + fade。菜单项 hover 背景 120ms。
- **Dialog**：遮罩淡入 200ms；面板 `opacity` + `translateY(8px→0)` + `scale(.97→1)`，280ms spring-soft（≈ gentle）；退出 160ms exit `translateY(4px)` + fade。不缩放全屏背景。
- **Toast**：从右下 `translateX(16px)` + opacity 进入 220ms back-out；退出 160ms 下滑 + fade；悬停暂停自动消失计时；多条堆叠时已有 Toast 让位 180ms。
- **右侧抽屉**（窄窗审核栏、成员编辑）：`translateX(100%→0)` 280ms emphasized；退出 200ms exit。

**C. Tab 与页面转场（方向）**
- **Tab 指示条**：单一指示条跨 Tab 滑动（FLIP / `layoutId`）240ms emphasized，不逐个淡入；文字颜色 120ms。
- **Tab 面板**：方向感知位移 8px + 淡入 220ms enter（向右切从 +8px 进，向左切从 −8px 进）；切换不重新触发列表错峰。
- **页面转场**（侧边栏路由）：内容区 opacity + `translateY(8px→0)` 240ms enter；旧页直接替换——不做双向滑动、wipe、共享元素 morph。快速连续切换以最新目标为准，取消未完成过渡。

**D. 列表入场、增删与重排**
- **首次出现 / 筛选结果刷新**：列表项错峰进入——每项 `opacity 0→1` + `translateY(6px→0)` 260ms enter，步长 28ms，**最多 6 项**（第 7 项起无延迟），总延迟 ≤280ms。重渲染、滚动、播放高亮**不**重复触发。
- **新增会议行**：入场 + 背景从 `--color-accent-soft` 淡出至透明 1200ms（一次性高亮）。
- **删除行**：`opacity→0` + 高度收起 200ms exit，下方行 FLIP 180ms 补位，不回弹。
- **重排**（时间 / 状态变化）：FLIP 220ms standard。
- **转写段落**：**不做入场错峰**（长列表、频繁滚动）；当前播放段高亮交叉淡入 180ms，左侧色条 `scaleY(0→1)` 180ms enter。

**E. 状态变化与进行中**
- **状态徽标切换**：旧徽标淡出、新徽标 `scale(.92→1)` + fade 180ms back-out；`完成` 的勾用 `stroke-dashoffset` 绘制 280ms（仅一次）。
- **PipelineStepper**：当前步骤图标 800ms linear 旋转；连接线填充 `scaleX(0→1)` 320ms emphasized；失败步骤图标做一次 400ms 的 `1→1.12→1` 脉动（**仅一次**，不循环）。
- **进度条**：确定进度填充 `scaleX` 320ms emphasized（更新间隔 <320ms 时合并更新，避免追赶抖动）；不确定进度为 40% 宽滑块 1400ms 往返；轨道静止。
- **录制中**：开始录音时主按钮触发一次 600ms 波纹（`scale 1→1.6`，`opacity .35→0`）+ 状态圆点 1600ms 呼吸（`opacity 1→.4`、`scale 1→1.15`）；暂停时呼吸停止、电平条 240ms 收回基线；结束时波纹与呼吸立即停止。计时器数字**不做**翻牌 / 跳动（久看疲劳）。
- **流式纪要**：光标 2px × 1em、`--color-accent`，`steps(2)` 1000ms 闪烁；“生成中”徽标 / 骨架用 1400ms 微光扫过；新小节标题 160ms 淡入；正文随真实 token 到达追加，不做逐字打字机；仅当用户位于滚动容器底部 24px 内才自动跟随，不抢用户滚动位置。
- **骨架**：微光扫过（`translateX(-100%→100%)`，1400ms linear，无限）替代透明度呼吸；窗口隐藏 / 最小化时暂停。
- **说话人指认 / 合并**：Chip 颜色交叉淡入 240ms + 新 Chip `scale(.92→1)` 200ms back-out；被指认段落行背景闪 `--color-accent-soft` 800ms 后淡出；右侧 cluster 卡片用 `layout` 移动 220ms；合并时目标 Chip 做一次 500ms 波纹。
- **声纹录入**：倒计时环 `stroke-dashoffset` 线性推进；开始录入同录音波纹；样本卡 180ms 淡入上移。
- **模型下载 / 导出 / 测试连接**：进度填充同进度条；完成后图标交换（下载 → 勾）180ms back-out；测试结果行 140ms 淡入 + 图标 `scale(.8→1)` 180ms back-out。

### 5.3 性能规则

- 只动画 `transform` / `opacity` / 颜色；`box-shadow` 仅用于少量 hover 卡片。布局变化用 FLIP / `transform` 替代 `top/left/width/height`。
- `will-change: transform` 只在动画期间或可 hover 的单个元素上临时添加，结束即移除；**不**给长列表每一行加。
- 错峰最多 6 项；转写列表、>50 行的会议列表不做错峰；虚拟列表滚动中不做任何入场动画。
- 所有循环动画在 `document.visibilityState === 'hidden'` 或窗口最小化时暂停（`animation-play-state: paused` / 停止 rAF）；组件卸载清理 rAF / timer / WAAPI。
- 动画不抢焦点、不阻塞点击：弹窗进入后焦点立即到位，不等动画结束；`pointer-events` 不在动画期间锁定。
- 连续触发可打断：新状态立即取代旧动画（快速切 Tab、连续 Toast、连续改指认），以最新状态为准，不排队。

### 5.4 实现选型

1. 90% 场景用 **CSS transition / `@keyframes`**（配合 `tokens.css` 变量）。
2. 需要数值弹簧、可中断、按序编排时用 **Web Animations API** 或 `motion`（framer-motion）的 `animate`。
3. 只有布局动画（Tab 指示条、列表增删让位、抽屉）才引入 `motion` 的 `layout` / `AnimatePresence`；不要为单点动效引入整套 GSAP。
4. 设置 → 通用 → 外观提供“减少动效”开关（默认跟随系统），写入 `<html data-reduced-motion="true">`；JS 用 `matchMedia('(prefers-reduced-motion: reduce)')` 与 `data-reduced-motion` 共同判断，CSS 用媒体查询与属性选择器。

### 5.5 Reduced motion 降级矩阵

| 动效 | 正常 | 减少动效（系统设置或应用开关） |
|---|---|---|
| 按钮 / 卡片按压回弹 | scale + back-out | 仅背景色 120ms，或即时 |
| 浮层 / Dialog / 抽屉 | 位移 + scale + 弹簧 | 仅 opacity 120ms，原地淡入淡出 |
| Toast | 侧滑 + 回弹 | opacity 120ms |
| 列表入场错峰 | 6 项依次 28ms 步长 | 同时 opacity 120ms，无位移 |
| Tab 指示条 / 面板转场 | FLIP 滑动 + 方向位移 | 指示条即时到位；面板 opacity 120ms |
| 录制呼吸 / 波纹 / 失败脉动 | 循环 / 一次性 | 关闭；红点常亮，状态文字仍播报 |
| 电平条 | rAF 平滑（attack/release） | 250ms 节流更新；保留 8% 最小高度；无回落动画 |
| 流式光标 / 微光 / 骨架 shimmer | 闪烁、扫光 | 静态光标；静态色块 `--color-background-sunken` |
| Spinner | 旋转 | 静止图标 + 文案（“解析中”） |
| 进度条 | 填充过渡 + 不确定滑块 | 离散更新或 250ms 过渡；不确定时静态 40% 条 + 百分比文字 |
| 说话人 Chip 弹出 / 波纹 / 行闪 | pop + flash | 仅颜色切换 120ms，无缩放无闪烁 |
| 滚动到当前段落 | `behavior: 'smooth'` | `behavior: 'auto'` 即时定位 |

---

## 6. 图标

- 图标库：**Phosphor Icons**（`@phosphor-icons/react`），全应用一套，禁止混用其他库或 emoji。
- 尺寸：16px（徽标内、输入内）、20px（按钮、导航）、24px（空状态、引导卡片）；`weight="regular"`，选中/强调用 `fill` 或 `bold` 仅限导航选中与非文字图标。
- 图标按钮必须有 `aria-label` + hover tooltip（延迟 400ms）；装饰性图标 `aria-hidden="true"`。
- 常用图标：`Microphone` / `MicrophoneSlash` / `Record` / `Stop` / `Pause` / `Play` / `Clock` / `Waveform` / `TextT` / `FileText` / `Sparkle` / `DownloadSimple` / `Trash` / `ArrowClockwise` / `MagnifyingGlass` / `Plus` / `Users` / `Gear` / `CheckCircle` / `WarningCircle` / `XCircle` / `SpinnerGap` / `FolderOpen` / `PencilSimple` / `CaretDown` / `X` / `SidebarSimple` / `SpeakerHigh`。
- 播放器播放/暂停用 `Play` / `Pause`（`weight="fill"`）；录音中节拍不用图标而用 CSS 圆点。

---

## 7. 核心组件索引

完整规格见 `components.md`，这里只列层级：

| 类别 | 组件 |
|---|---|
| 框架 | AppShell（标题栏 / Sidebar / Topbar）、Tabs、Dialog / ConfirmDialog、Popover、Toast |
| 操作 | Button（accent 主操作 / record 录音 / secondary / ghost / danger / icon）、DropdownMenu、SegmentedControl（倍速） |
| 表单 | Field、Input、Textarea、Select、Combobox（供应商）、Checkbox、Radio、Switch |
| 反馈 | StatusBadge、JobStatus、PipelineStepper、ProgressBar、InlineAlert、EmptyState、Skeleton、StreamingCursor |
| 音频 | AudioPlayerBar、ProgressSlider、LevelMeter、WaveformBars、VoiceprintEnrollCard |
| 业务 | MeetingRow、TranscriptList / UtteranceRow、SpeakerChip、SpeakerAssignPopover、MinutesView、ProviderConfigCard、ModelCard |

组件尺寸线：控件高度 sm 28 / md 32 / lg 40（录音主按钮 48；播放器播放键 40）。可点击目标最小 24×24（WCAG 2.5.8），相邻目标间距 ≥4px。

---

## 8. 状态、文案与交互反馈

### 8.1 状态词汇表（全应用统一）

| 领域 | 状态 | 展示 |
|---|---|---|
| 解析任务 `jobs(status)` | 待运行 | 中性徽标 `--color-muted` 风格 · “排队中” |
| | 运行中 | 蓝色徽标 + 旋转图标 / 不确定进度条 · “解析中 · 转写” |
| | 完成 | 绿色对勾徽标 · “已完成” |
| | 失败 | 红色徽标 + `重试` 按钮 · 展示 `error` 原因 |
| 解析阶段 `stage` | 转写(ASR+VAD) → 说话人分离 → 声纹匹配 | `PipelineStepper` 三段，已完成打勾、当前旋转、未开始灰 |
| 纪要 `minutes` | 未生成 / 生成中 / 已完成 / 失败 | 同任务状态；生成中显示流式文本 + 光标 + “停止生成” |
| 会议 | 录音中 / 待解析 / 解析中 / 已完成 / 解析失败 | 列表行内徽标；录音中为红色呼吸点 + 计时 |
| 声纹 | 已录入 / 样本不足 / 未录入 | 成员行小标签；未录入说明“会后可手动指认” |
| 模型 | 已就绪 / 缺失 / 下载中 / 校验失败 | 侧栏状态条 + 模型管理卡片 |

### 8.2 反馈规则

- 操作 ≤ 1 秒完成：按钮显示 loading（禁用 + `SpinnerGap` 旋转），完成后轻提示；不弹全屏 loading。
- 长任务（解析、纪要、下载）：持久进度展示在任务所属对象上（会议行 / 纪要页 / 模型卡片），不依赖 Toast；应用重启后状态仍在。
- 失败：就地展示原因（模型/磁盘/网络）+ 主操作“重试” + 次操作“查看详情”（若有日志）；Toast 只做同步提示。
- 成功：可撤销的轻操作（如重命名、改指认）直接生效 + Toast“已改为 张三”；不可逆操作（删除会议、放弃录音）**必须二次确认**。
- 二次确认文案：标题写动作 + 对象，正文说明后果，按钮写具体动词。
  - 例：标题“删除会议《产品周会 - 12月17日》？”正文“将同时删除该会议的录音、转写全文和会议纪要，且无法恢复。”按钮：`删除会议`（危险红）/ `保留会议`（默认焦点在保留）。
  - 例：放弃录音：“放弃本次录音？”正文“已录制的 12 分 30 秒内容将被丢弃且无法恢复。”按钮：`放弃录音` / `继续录音`。
- 空状态：一句话说明 + 一个明确行动按钮。例：“还没有会议记录。开始第一场录音，结束时会自动转写并生成纪要。” → `去录音`。
- 搜索无结果：“没有找到包含‘关键词’的会议” + `清除搜索`。

### 8.3 键盘

| 按键 | 作用域 | 行为 |
|---|---|---|
| `Space` | 会议详情（焦点不在输入框/按钮时） | 播放 / 暂停 |
| `←` / `→` | 会议详情 | 后退 / 前进 5 秒 |
| `↑` / `↓` | 转写列表聚焦时 | 上 / 下一段发言并定位播放 |
| `Enter` | 转写段落聚焦时 | 从该段开始播放 |
| `Cmd/Ctrl+F` | 会议列表 | 聚焦搜索框 |
| `Cmd/Ctrl+1…4` | 全局（非输入态） | 切换侧边栏：录音 / 会议 / 团队 / 设置 |
| `Esc` | 弹窗/浮层/编辑态 | 关闭并返回触发元素 |
| `Tab / Shift+Tab` | 全局 | 焦点顺序按视觉顺序；弹窗内焦点陷阱 |

焦点样式（全局）：

```css
:where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: var(--focus-ring-width) solid var(--color-ring);
  outline-offset: var(--focus-ring-offset);
  box-shadow: 0 0 0 4px var(--color-focus-shadow);
}
```

### 8.4 表单校验与错误提示

**校验时机**
- 初始不报错；字段 **blur** 时校验单字段（仅当用户改动过或输入过内容）；必填为空的错误只在**提交**时报告，不抢跑。
- 字段首次出错后，改为 **input 时实时复检**；值一旦有效立即清除该字段的错误文案、红色边框与 `aria-invalid`。
- 提交时校验全部字段，按“先定位、再修复”处理失败（见下）。
- 异步校验（测试连接、检查目录、校验 checksum）只在显式点击或提交时发起，进行中去重，不随输入逐字请求。

**提交按钮**
- **不要**因表单尚未通过校验而预先禁用提交按钮；点击后校验并直接指出要改什么。
- 仅在请求进行中禁用（loading 文案保留，如“保存中…”/“测试中…”，`aria-busy="true"`），并用 in-flight 标记防重复提交；完成后恢复可点击。
- 因外部条件不可操作（如录音占用、未选供应商导致字段禁用）时，禁用原因用辅助说明 + `aria-describedby` 告知；这不属于表单校验错误。

**错误展示**
- **字段级**（默认）：控件下方 12px/1.4 错误行，`WarningCircle` 16px 图标 + 文案（不靠红色单独表达）；控件边框 `--color-destructive`；控件 `aria-invalid="true"`，`aria-describedby` 同时指向错误 id 与已有辅助说明 id；错误文案容器用 `role="alert"`（或表单级 `aria-live="assertive"` 只播报一次）。
- **单字段错误**：提交失败后聚焦该字段并滚动到可见位置。
- **多字段错误（≥2）**：表单顶部显示 `ErrorSummary`（`role="alert"`、`tabIndex={-1}`，底 `--color-destructive-soft`、左 3px `--color-destructive` 边、内边距 12×14px、圆角 8px，标题 14px/600：“有 2 项需要修改”）。每条为按钮/链接，文案与字段内联错误**完全相同**，点击定位并聚焦对应字段；提交失败后焦点移到汇总容器（标题）；字段内联错误仍保留。重新提交时已修复的项从汇总移除，全部修复后汇总消失。
- **字段错误文案**：中文，`{字段名} + 原因 + 如何修复`，复用字段标签用词，给出期望格式或示例；不出现原始错误码、英文异常或堆栈，不责怪用户。
  - 好：“请输入成员姓名。” / “请输入岗位，例如：产品经理。” / “请输入以 https:// 开头的地址，例如 https://api.example.com/v1” / “模型 ID 不能为空，例如 qwen2.5-72b-instruct。” / “连接超时，请检查网络或 Base URL。”
  - 差：“Invalid input” / “必填” / “Error 401” / “请输入正确的值”。
- **表单/操作级错误**（保存失败、读取失败、连接失败、导出失败）：就地 `InlineAlert danger`（或字段所属的结果行）持久展示，带具体原因 + 恢复路径（`重试` / 修改后重试 / `去设置`）；保留所有已填值，不 `reset()`、不清空失败字段（密钥类字段可保留占位不回显）。
- **错误不自动消失**：表单与关键失败不得只靠 Toast 汇报；错误提示在问题解决或用户手动关闭前保持可见。Toast 仅用于非关键成功/信息（3 秒自动消失）；失败若没有就地容器，Toast 也必须手动关闭（不设自动消失）。

**动效与布局**
- 错误文案 140ms 淡入 + `translateY(-4px→0)`，不抖动、不闪烁；错误行预留 18px 行高（或 140ms 平滑展开），避免字段跳动与布局下移。

**容错与无障碍**
- 自动 `trim` 首尾空格；URL 允许末尾斜杠；不阻止粘贴；失败后完整保留用户输入（`keep-input-on-error`）。
- 弹窗中有未保存改动时，`Esc`/遮罩/取消先确认“放弃未保存的修改？”；无改动直接关闭（`unsaved-changes-guard`）。
- 校验失败后用 `role="alert"` / `aria-live` 播报错误文本；纯视觉红框不足以传达错误。
- 错误/成功状态颜色对比度 ≥ 4.5:1（沿用 §2.4）。

---

## 9. 可访问性基线

1. 文本对比度 ≥ 4.5:1，大字号/图标 ≥ 3:1；控件边界 ≥ 3:1；已按 §2.4 校验。
2. 所有交互元素可 Tab 到达、有可见焦点环；打开弹窗/浮层时焦点移入并限制在内部，关闭后归还触发元素。
3. 状态变化用 ARIA live 适度播报：录音开始/暂停/结束、解析完成/失败、导出完成；**不**每秒播报计时器和电平。
4. 录音电平条、波形为装饰性可视化：`aria-hidden="true"`，旁边提供文字状态（“正在录音 00:12:34”）；若作为测量控件则用 `role="meter"` + 可读值。
5. 图标按钮有名称；徽标不只用颜色（“完成/失败”有图标与文字）；说话人有姓名文本与首字头像。
6. 表单错误：`aria-invalid` + `aria-describedby` 指向字段下方错误文案，错误文案包含字段名与修复方法。
7. 支持键盘快捷键且可发现（tooltip / 菜单提示）；`prefers-reduced-motion` 或“减少动效”开关开启时按 §5.5 降级，状态信息不因动效关闭而丢失。
8. 列表虚拟化（转写 > 100 段）时保持焦点与滚动位置；自动滚动仅在用户位于底部时发生。
9. 文本缩放 200% 不破版：使用 rem/相对单位，阅读列可缩放，不写死高度（除固定 chrome）。

---

## 10. 反模式（禁止）

- ❌ 把录制红当常规主按钮/链接色；同屏两个红色主按钮；用红色做装饰。
- ❌ 用 emoji 当图标；混用多套图标库。
- ❌ 大面积渐变、玻璃拟态、霓虹、重阴影、圆角 >16px 的卡片。
- ❌ 用纯颜色区分说话人/状态（不看名字/文字也能用是底线）。
- ❌ 去掉 focus outline 而不给替代；hover 才出现的唯一操作（审核“改指认”“合并”必须常驻可见或可通过键盘/菜单到达）。
- ❌ 无进度指示的长任务；失败只弹 Toast 不给重试；静默成功。
- ❌ 滚动揭示、视差、自动轮播、磁吸光标、共享元素 morph 等营销页动效（入场错峰仅限列表/卡片首次出现且 ≤6 项）；循环动效出现在非“进行中”状态上。
- ❌ 超过 420ms 的界面过渡、弹跳 >1.12 倍的夸张回弹、抖动式错误提示、给长列表/转写段落加入场动画。
- ❌ 硬编码 hex / 像素魔法数；绕过 `tokens.css`。
- ❌ Google Fonts CDN、运行时联网资源（离线桌面应用）。
- ❌ 移动端底部导航、移动端断点适配（非目标平台）。

---

## 11. 交付前检查清单

- [ ] 只使用 `tokens.css` 语义变量，无硬编码颜色/阴影。
- [ ] Light 与 Dark 两种主题均检查（切换 `data-theme`）。
- [ ] 文案为中文、动词开头；无“确定/取消”模糊按钮；破坏性操作写清对象与后果。
- [ ] 所有可点击元素有 hover / active / focus-visible / disabled 四态；`cursor: pointer`。
- [ ] 图标按钮有 `aria-label`，装饰图标 `aria-hidden`；无 emoji 图标。
- [ ] 键盘可完成主流程：录音开始/暂停/结束、改指认、搜索、播放、导出。
- [ ] 弹窗焦点陷阱与归还；Esc 可关闭。
- [ ] 长任务有持久状态 + 进度 + 失败原因 + 重试；重启后状态可恢复展示。
- [ ] 空状态、加载态、错误态、超长文本（长标题省略 + tooltip、长会议虚拟化）均已设计。
- [ ] `prefers-reduced-motion`（及“减少动效”开关）下按 §5.5 矩阵逐项降级：无呼吸/位移/闪烁/微光，进度与状态文字仍清晰可读。
- [ ] 动效时长与缓动来自 §5.1 令牌；循环动画在窗口隐藏时暂停；列表错峰 ≤6 项且仅在首次出现时触发。
- [ ] 弹窗/浮层焦点即时到位，不等待动画结束；连续触发可打断，以最新状态为准。
- [ ] 1024×700、1280×820、1440×900 三个窗口尺寸无溢出、无横向滚动、无内容被固定栏遮挡；另加测 1199×700 与 1200×820 两个断点边界。
- [ ] 主题偏好（跟随系统/浅色/深色）持久化；`appearance=system` 时随系统切换；启动无浅色闪屏；暗色下边框、四态、`-soft` 底错误文字与遮罩均已检查。
- [ ] 表单：blur 校验、提交不预禁用、错误就地持久并含修复说明、修复即清除；多错误时显示可聚焦的 `ErrorSummary` 并保留内联错误；保存失败保留全部输入。
- [ ] 导航：当前项 `aria-current="page"`；切页/返回恢复滚动、搜索与筛选；`Cmd/Ctrl+1…4` 可用；右侧抽屉 `Esc` 可关且焦点归还触发按钮。
- [ ] 不引入联网资源（字体、图标、图片全部本地）。
