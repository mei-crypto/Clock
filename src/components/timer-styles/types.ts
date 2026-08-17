import type { TimerStyle } from '../../types'

/** 所有计时器样式共用的统一 props */
export interface TimerViewProps {
  /** 0-1 */
  progress: number
  running: boolean
  paused: boolean
  /** 中央大字（如 25:00） */
  centerText: string
  /** 副标题（如 专注中） */
  subtitle: string
  onClick?: () => void
}

export interface TimerStyleOption {
  id: TimerStyle
  name: string
  icon: string
}

export const TIMER_STYLES: TimerStyleOption[] = [
  { id: 'ring', name: '圆环', icon: '○' },
  { id: 'digit', name: '数字', icon: '⊥' },
  { id: 'moon', name: '月相', icon: '☾' },
  { id: 'grid', name: '网格', icon: '▦' },
]

/** 格式化时间为 mm:ss 或 h:mm:ss */
export function formatTime(sec: number): string {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
