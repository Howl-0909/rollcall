import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * tailwind-merge 默认不认识 Rollcall 的自定义字号与语义色（如 `text-body`、
 * `text-foreground`），会把它们都当成 text-color 合并。这里把自定义字号
 * 显式注册到 text（font-size）分组，保证 `cn('text-body', 'text-foreground')`
 * 两类工具类可以共存。
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['timer', 'display', 'h1', 'h2', 'h3', 'body', 'body-lg', 'sm', 'xs'],
      ease: ['standard', 'enter', 'exit', 'emphasized', 'back-out', 'spring-soft', 'linear'],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
