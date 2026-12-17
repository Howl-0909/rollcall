import { useState, type CSSProperties } from "react"
import { Pause, Play } from "@phosphor-icons/react"

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(total / 60)
  const rest = total % 60
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`
}

interface AudioPlayerBarProps {
  durationSeconds?: number
  initialProgress?: number
}

/**
 * AudioPlayerBar（示例）—— components.md §8 的核心外观与交互：
 * 40px 圆形播放键、tabular 时间、波形蓝进度条、倍速选择。
 */
export function AudioPlayerBar({
  durationSeconds = 32 * 60 + 18,
  initialProgress = 0.34,
}: AudioPlayerBarProps) {
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(Math.round(initialProgress * 100))
  const currentSeconds = (progress / 100) * durationSeconds

  return (
    <div
      className="flex h-(--layout-player-h) items-center gap-3 rounded-md border border-border-strong bg-background px-5"
      role="group"
      aria-label="录音回放"
    >
      <button
        type="button"
        aria-label={playing ? "暂停" : "播放"}
        onClick={() => setPlaying((value) => !value)}
        className="rc-btn inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-active"
      >
        {playing ? (
          <Pause key="pause" aria-hidden="true" size={20} weight="fill" className="rc-anim-pop" />
        ) : (
          <Play key="play" aria-hidden="true" size={20} weight="fill" className="rc-anim-pop" />
        )}
      </button>

      <span className="w-11 shrink-0 text-right text-sm text-foreground tabular-nums">
        {formatTime(currentSeconds)}
      </span>

      <input
        type="range"
        min={0}
        max={100}
        value={progress}
        onChange={(event) => setProgress(Number(event.target.value))}
        aria-label="播放进度"
        aria-valuetext={`${formatTime(currentSeconds)}，共 ${formatTime(durationSeconds)}`}
        className="rc-range min-w-0 flex-1"
        style={{ "--rc-range-progress": `${progress}%` } as CSSProperties}
      />

      <span className="w-11 shrink-0 text-sm text-muted-foreground tabular-nums">
        {formatTime(durationSeconds)}
      </span>

      <label className="sr-only" htmlFor="playback-rate">
        播放倍速
      </label>
      <select
        id="playback-rate"
        defaultValue="1"
        className="h-7 shrink-0 rounded-sm border border-border-control bg-surface px-2 text-xs text-foreground transition-colors duration-(--duration-fast) ease-standard hover:border-foreground-secondary"
      >
        <option value="1">1×</option>
        <option value="1.25">1.25×</option>
        <option value="1.5">1.5×</option>
        <option value="2">2×</option>
      </select>
    </div>
  )
}
