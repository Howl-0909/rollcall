import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

export type Appearance = "system" | "light" | "dark"
export type ResolvedTheme = "light" | "dark"

const APPEARANCE_KEY = "rollcall.appearance"
const REDUCED_MOTION_KEY = "rollcall.reducedMotion"

type ThemeContextValue = {
  appearance: Appearance
  resolvedTheme: ResolvedTheme
  setAppearance: (appearance: Appearance) => void
  reducedMotion: boolean
  setReducedMotion: (enabled: boolean) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function readAppearance(): Appearance {
  if (typeof window === "undefined") return "system"
  try {
    const value = window.localStorage.getItem(APPEARANCE_KEY)
    if (value === "light" || value === "dark" || value === "system") return value
  } catch {
    // localStorage 不可用时退回默认值
  }
  return "system"
}

function readReducedMotion(): boolean {
  if (typeof window === "undefined") return false
  try {
    return window.localStorage.getItem(REDUCED_MOTION_KEY) === "true"
  } catch {
    return false
  }
}

function getSystemDark(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false
  return window.matchMedia("(prefers-color-scheme: dark)").matches
}

/**
 * 浏览器预览阶段的主题实现（占位）。
 * Electron 接入后按 MASTER §2.5 改为：偏好经 preload IPC 存主进程，
 * 收到 `theme:resolved` 后只写 `document.documentElement.dataset.theme`；
 * 本 context 的对外接口与 DOM 契约保持不变。
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearanceState] = useState<Appearance>(readAppearance)
  const [reducedMotion, setReducedMotionState] = useState<boolean>(readReducedMotion)
  const [systemDark, setSystemDark] = useState<boolean>(getSystemDark)

  const resolvedTheme: ResolvedTheme =
    appearance === "system" ? (systemDark ? "dark" : "light") : appearance

  // 系统主题变化：appearance=system 时实时重新解析
  useEffect(() => {
    if (!window.matchMedia) return
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
  }, [resolvedTheme])

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.dataset.reducedMotion = "true"
    } else {
      delete document.documentElement.dataset.reducedMotion
    }
  }, [reducedMotion])

  // 窗口隐藏 / 最小化时暂停循环动效（MASTER §5.3）
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        document.documentElement.dataset.windowHidden = "true"
      } else {
        delete document.documentElement.dataset.windowHidden
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange)
    onVisibilityChange()
    return () => document.removeEventListener("visibilitychange", onVisibilityChange)
  }, [])

  const setAppearance = useCallback((next: Appearance) => {
    setAppearanceState(next)
    try {
      window.localStorage.setItem(APPEARANCE_KEY, next)
    } catch {
      // ignore
    }
  }, [])

  const setReducedMotion = useCallback((enabled: boolean) => {
    setReducedMotionState(enabled)
    try {
      window.localStorage.setItem(REDUCED_MOTION_KEY, String(enabled))
    } catch {
      // ignore
    }
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({
      appearance,
      resolvedTheme,
      setAppearance,
      reducedMotion,
      setReducedMotion,
    }),
    [appearance, resolvedTheme, setAppearance, reducedMotion, setReducedMotion],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme 必须在 ThemeProvider 内使用")
  }
  return context
}
