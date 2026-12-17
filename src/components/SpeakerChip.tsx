import type { CSSProperties, ReactNode } from "react"

import { cn } from "@/lib/utils"

export type SpeakerColorIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

/** 说话人 8 色按 cluster id 稳定分配；超出循环并保留数字后缀。 */
export function speakerStyle(index: number): CSSProperties {
  const n = ((Math.max(1, Math.trunc(index)) - 1) % 8) + 1
  return {
    "--rc-sp-bg": `var(--speaker-${n}-bg)`,
    "--rc-sp-fg": `var(--speaker-${n}-fg)`,
    "--rc-sp-dot": `var(--speaker-${n}-dot)`,
  } as CSSProperties
}

interface SpeakerChipProps {
  children: ReactNode
  colorIndex?: number
  /** 未知说话人（待指认）：使用警告色，文案与图标仍为主要标识。 */
  unknown?: boolean
  className?: string
}

/** SpeakerChip —— components.md §11：高 24px，圆点 + 姓名 · 岗位。 */
export function SpeakerChip({
  children,
  colorIndex = 1,
  unknown = false,
  className,
}: SpeakerChipProps) {
  if (unknown) {
    return (
      <span
        className={cn(
          "inline-flex h-6 w-fit items-center gap-1.5 rounded-full bg-warning-soft px-2 text-xs font-medium text-warning",
          className,
        )}
      >
        <span aria-hidden="true" className="size-1.5 rounded-full bg-warning" />
        {children}
      </span>
    )
  }

  return (
    <span
      style={speakerStyle(colorIndex)}
      className={cn(
        "inline-flex h-6 w-fit items-center gap-1.5 rounded-full bg-(--rc-sp-bg) px-2 text-xs font-medium text-(--rc-sp-fg)",
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-(--rc-sp-dot)" />
      {children}
    </span>
  )
}
