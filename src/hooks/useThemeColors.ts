/** 订阅当前主题色 —— 组件内使用避免硬编码颜色 */
import { useFocusStore } from '../store/focusStore'
import { getTheme } from '../data/themes'
import type { ThemeConfig } from '../data/themes'

/** 返回当前激活的主题配置（响应式） */
export function useThemeColors(): ThemeConfig {
  const theme = useFocusStore((s) => s.prefs.colorTheme)
  return getTheme(theme)
}
