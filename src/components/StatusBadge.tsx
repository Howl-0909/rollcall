import type { ComponentProps } from "react"
import {
  CheckCircle,
  Clock,
  SpinnerGap,
  WarningCircle,
  XCircle,
} from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"

export type StatusTone =
  | "neutral"
  | "info"
  | "running"
  | "success"
  | "warning"
  | "danger"

interface StatusBadgeProps extends Omit<ComponentProps<typeof Badge>, "variant"> {
  tone: StatusTone
}

/** StatusBadge —— 统一任务/会议/模型状态展示（文字 + 图标 + 颜色，不只靠颜色）。 */
export function StatusBadge({ tone, children, ...props }: StatusBadgeProps) {
  return (
    <Badge variant={tone} {...props}>
      {tone === "neutral" && <Clock aria-hidden="true" weight="regular" />}
      {tone === "info" && <Clock aria-hidden="true" weight="regular" />}
      {tone === "running" && (
        <SpinnerGap aria-hidden="true" className="rc-anim-spin" />
      )}
      {tone === "success" && <CheckCircle aria-hidden="true" weight="fill" />}
      {tone === "warning" && <WarningCircle aria-hidden="true" weight="regular" />}
      {tone === "danger" && <XCircle aria-hidden="true" weight="fill" />}
      {children}
    </Badge>
  )
}
