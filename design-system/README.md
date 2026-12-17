# Rollcall 设计系统

本目录是 Rollcall（桌面会议录音 + 声纹识别）的 UI 设计系统，基于 `docs/architecture.md` 与 `ui-ux-pro-max` v2.15.0 的检索结果整理（2026-12-17）。

## 文件

```
design-system/
└── rollcall/
    ├── MASTER.md        全局唯一事实来源：设计方向、颜色、字体、布局、动效、无障碍、检查清单
    ├── components.md    组件规范：AppShell / Button / 表单 / 状态徽标 / 播放器 / 转写 / 审核 / 录音 / 纪要 / 设置
    ├── tokens.css       CSS 变量（可直接引入渲染进程）：Light + Dark + 说话人 8 色 + 布局/动效
    ├── tokens.json      W3C DTCG 令牌（与 tokens.css 对应，供工具/设计软件消费）
    ├── preview.html     可视化样张（双击打开，右上角可切换浅色/深色）
    └── pages/
        ├── onboarding.md        首次启动与模型下载
        ├── recording.md         录音页
        ├── meeting-list.md      会议列表
        ├── meeting-detail.md    会议详情 / 复盘页
        ├── team-management.md   团队与成员（含声纹录入）
        └── settings.md          设置（LLM / 模型管理 / 提示词 / 通用）
```

## 使用方式（给后续实现会话）

1. 先读 `rollcall/MASTER.md`（§1 方向、§2 颜色、§3 字体、§4 布局、§10 反模式、§11 检查清单）。
2. 做具体页面前读 `rollcall/pages/<page>.md`——页面规则覆盖 MASTER。
3. 组件行为查 `rollcall/components.md`；取值只用 `tokens.css` 的 CSS 变量，不写 hex。
4. 渲染进程入口引入：

   ```ts
   import './design-system/rollcall/tokens.css';
   // 主题切换：document.documentElement.dataset.theme = 'light' | 'dark'
   ```

5. 字体：`Plus Jakarta Sans` 需本地打包（如 `@fontsource-variable/plus-jakarta-sans` 或自托管 woff2），**不要引用 Google Fonts CDN**；中文回退系统 PingFang SC / Microsoft YaHei。
6. 图标统一用 `@phosphor-icons/react`。

## 一句话设计方向

**安静的录音室**：中性纸面 + 两个信号色——录制红（现场 / 危险）与波形蓝（操作 / 回放 / AI）；瑞士极简网格、16px/1.8 的阅读排版、状态先于装饰、桌面键盘优先、离线可用。动效按“反馈 / 空间 / 状态”三类编排（Motion 6/10：按压回弹、弹性浮层、共享 Tab 指示条、列表错峰 ≤6 项、录制呼吸与流式微光），全部按 `MASTER.md` §5.5 支持减少动效降级；`preview.html` 第 08 节可直接交互体验。

## 变更约定

- 颜色 / 间距 / 字体等基座变化：先改 `tokens.css` 与 `tokens.json`，再同步 `MASTER.md` 对应表格。
- 新增页面：在 `pages/` 下加同名文件，只写与 MASTER 不同的覆盖项。
- 修改前确认对比度（文本 ≥ 4.5:1，控件边界 ≥ 3:1），并同时检查 Light / Dark。
