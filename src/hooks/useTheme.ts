/** 主题 Hook —— 根据当前主题注入 CSS 变量 */
import { useEffect } from 'react'
import { useFocusStore } from '../store/focusStore'
import { getTheme } from '../data/themes'

/** 把主题色注入为 CSS 变量，供 tailwind 任意值和组件使用 */
export function useTheme(): void {
  const theme = useFocusStore((s) => s.prefs.colorTheme)
  const reducedMotion = useFocusStore((s) => s.prefs.reducedMotion)

  useEffect(() => {
    const cfg = getTheme(theme)
    const root = document.documentElement
    root.style.setProperty('--lx-primary', cfg.primary)
    root.style.setProperty('--lx-primary-light', cfg.primaryLight)
    root.style.setProperty('--lx-primary-rgb', cfg.primaryRgb)
    root.style.setProperty('--lx-secondary-rgb', cfg.secondaryRgb)
    root.style.setProperty('--lx-gold', cfg.gold)
    root.style.setProperty('--lx-ding-freq', String(cfg.dingFreq))

    // 标记减少动画
    if (reducedMotion) {
      root.setAttribute('data-reduced-motion', 'true')
    } else {
      root.removeAttribute('data-reduced-motion')
    }
  }, [theme, reducedMotion])
}
