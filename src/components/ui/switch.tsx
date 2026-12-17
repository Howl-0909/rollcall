import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Switch —— 对应 components.md §3
 * 28×16 轨道，12px 圆点，选中用波形蓝 --color-accent；位移 180ms back-out。
 */
function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer group/switch inline-flex h-4 w-7 shrink-0 items-center rounded-full p-0.5",
        "border border-transparent",
        "transition-colors duration-(--duration-fast) ease-standard",
        "data-[state=checked]:bg-accent data-[state=unchecked]:bg-border-control",
        "disabled:cursor-not-allowed disabled:opacity-45",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block size-3 rounded-full bg-on-accent shadow-xs",
          "transition-transform duration-(--duration-base) ease-back-out",
          "group-active/switch:scale-90",
          "data-[state=checked]:translate-x-3 data-[state=unchecked]:translate-x-0",
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
