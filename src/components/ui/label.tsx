import * as React from "react"
import { Label as LabelPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/** Label —— 13px / 500，--color-foreground-secondary，与控件间距 6px（gap-1.5）。 */
function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-1.5 text-sm font-medium text-foreground-secondary select-none",
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-45",
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-45",
        className,
      )}
      {...props}
    />
  )
}

export { Label }
