# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

**Rollcall（点名）**：面向线下多人会议的 macOS / Windows 桌面录音软件。通过本地声纹识别把发言对到 Team 成员，录音结束后自动完成 `转写(ASR+VAD) → 说话人分离 → 声纹匹配`，并流式生成会议纪要，支持导出 `.docx` / `.md`。界面仅中文，MIT 协议。

## 当前仓库状态

仓库目前只有文档与设计系统，**尚无应用代码**（无 `package.json`、构建或测试命令）。实现从零开始时：

- `docs/architecture.md` 是产品范围、技术选型、数据模型与验收标准的唯一依据（架构决策优先于本文档摘要）。
- 交付顺序见 `docs/architecture.md` §8：项目骨架与模型管理 → Team 管理与声纹录入 → 录音全流程 → 解析流水线与会议复盘 → 会议纪要与导出 → 打包发布。
- 界面实现必须遵循 `design-system/rollcall/` 下的规范（见下）。

## 架构要点（详见 `docs/architecture.md`）

技术栈：Electron + React + TypeScript；本地 AI 推理走 `sherpa-onnx-node`（VAD / ASR / 说话人分离 / 声纹 embedding）；SQLite（better-sqlite3）+ 本地音频文件；LLM 接入封装在 `LlmService`（基于 `@earendil-works/pi-ai`）；electron-builder 打包。

三层进程与强制约束：

```
Renderer（React）  页面 + 录音采集：getUserMedia + AudioWorklet → 16kHz 单声道 PCM 块
   │ preload contextBridge（类型化 IPC）+ MessagePort
Main 进程          录音分片落盘 WAV、SQLite、持久化任务队列、导出、safeStorage 存 API Key、pi-ai 流式纪要、模型下载校验、托盘/单实例锁
   │ 子进程（utilityProcess / fork）
AI Worker          sherpa-onnx-node：VAD → ASR → 说话人分离 → 声纹匹配，每段完成即回报主进程写库
```

- 重推理必须在独立子进程，不能阻塞主进程事件循环；录音采集放渲染进程。
- 所有业务状态以 SQLite 为准，渲染进程只是视图；任务串行排队（同一时刻只跑一个）。
- 解析任务状态机 `待运行 → 运行中 → 完成/失败`，阶段与状态持久化，重启后未完成任务回到队列，失败可从失败段续跑；解析完成后自动排入纪要生成任务。
- 全部音频处理在本机完成；只有带发言人标签的转写文本会发给用户配置的 LLM。
- API Key 仅用 Electron `safeStorage` 加密存储，不落明文、不依赖环境变量；MVP 仅支持 API Key，不支持 OAuth。
- 模型文件（几百 MB）不打进安装包：首次启动引导下载，支持镜像 URL / 手动导入 / checksum 校验。
- 数据表与字段见 `docs/architecture.md` §5（`teams`、`team_members`、`voiceprints`、`meetings`、`speaker_clusters`、`utterances`、`minutes`、`jobs`）。声纹只存 embedding 向量，不存原声。
- 声纹规则：成员声纹取多份样本质心；指认为 Team 成员后将说话人音色沉淀进成员声纹库；仅本次会议有效的临时姓名不写入 Team；MVP 不做说话人拆分。
- 明确不做（Out）清单见 `docs/architecture.md` §3.2，实现时不要顺手添加（如系统音频内录、PDF 导出、回收站、代码签名等）。

## 设计系统（`design-system/rollcall/`）

实现任何 UI 前按此顺序阅读：

1. `MASTER.md`：设计方向（安静的录音室）、语义色、字体、App Shell 布局、动效、可访问性、反模式与检查清单。**页面规则覆盖 MASTER，MASTER 覆盖组件细节。**
2. `pages/<page>.md`：具体页面规范（onboarding / recording / meeting-list / meeting-detail / team-management / settings）。
3. `components.md`：组件行为与状态规范（AppShell、Button、表单、StatusBadge、PipelineStepper、AudioPlayer、TranscriptList、SpeakerAssignPopover、VoiceprintEnrollCard、MeetingRow、MinutesView、ProviderConfigCard 等）。

必须遵守的硬性规则：

- 渲染进程入口引入 `design-system/rollcall/tokens.css`，样式取值只用其中的 CSS 变量，**禁止硬编码 hex / 阴影 / 毫秒魔法数**；主题切换用 `document.documentElement.dataset.theme = 'light' | 'dark'`；减少动效用 `<html data-reduced-motion="true">` 与 `prefers-reduced-motion`。
- 色彩语义：录制红 `--color-primary` 只用于录音/危险操作；波形蓝 `--color-accent` 用于确认、导出、AI、选中、焦点环。同屏最多一个实心主按钮。
- 图标统一 `@phosphor-icons/react`，禁止 emoji 与其他图标库。
- 字体 `Plus Jakarta Sans` 需本地打包（`@fontsource-variable/plus-jakarta-sans` 或自托管 woff2），中文回退系统 PingFang SC / Microsoft YaHei；**禁止引用 Google Fonts CDN 或任何运行时联网资源**（离线桌面应用）。
- 只需支持桌面窗口 1024×700 及以上，不做移动端断点。
- 动效只动 `transform` / `opacity` / 颜色；按 `MASTER.md` §5.5 矩阵支持减少动效降级。
- `preview.html` 是可视化样张，可直接在浏览器打开查看 Light/Dark。
- 变更基座（颜色/间距/字体/动效令牌）时：先改 `tokens.css` 与 `tokens.json`，再同步 `MASTER.md` 对应表格；新增页面在 `pages/` 加同名文件，只写对 MASTER 的覆盖项。
