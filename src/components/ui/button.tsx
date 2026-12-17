import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * Button —— 对应 design-system/rollcall/components.md §2
 * 变体：accent（页面主操作，波形蓝）/ record（录音，录制红）/ secondary /
 *       ghost / danger / danger-ghost。
 * 尺寸：sm 28 / md 32 / lg 40 / record-lg 48；图标按钮为正方形。
 */
const buttonVariants = cva(
  [
    "rc-btn inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-sm border border-transparent font-medium select-none",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        accent: "bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-active",
        record: "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active",
        secondary:
          "border-border-control bg-transparent text-foreground hover:bg-background-sunken active:bg-background-sunken",
        ghost:
          "bg-transparent text-muted-foreground hover:bg-background-sunken hover:text-foreground active:bg-background-sunken",
        danger:
          "bg-destructive text-on-destructive hover:bg-primary-hover active:bg-primary-active",
        "danger-ghost":
          "bg-transparent text-destructive-soft-foreground hover:bg-destructive-soft active:bg-destructive-soft",
      },
      size: {
        sm: "h-7 gap-1.5 px-2.5 text-sm [&_svg]:size-4",
        md: "h-8 gap-2 px-3 text-body [&_svg]:size-4",
        lg: "h-10 gap-2 rounded-md px-5 text-body [&_svg]:size-5",
        "record-lg": "h-12 gap-2 rounded-md px-6 text-h3 font-semibold [&_svg]:size-5",
        "icon-sm": "size-7 p-0 text-body [&_svg]:size-4",
        icon: "size-8 p-0 text-body [&_svg]:size-4",
        "icon-lg": "size-10 p-0 text-body [&_svg]:size-5",
      },
    },
    defaultVariants: {
      variant: "accent",
      size: "md",
    },
  },
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }

function Button({
  className,
  variant = "accent",
  size = "md",
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
