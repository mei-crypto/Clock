/** 主题配置 —— 5 种莫兰迪低饱和色系 */
import type { ColorTheme } from '../types'

export interface ThemeConfig {
  id: ColorTheme
  name: string
  description: string
  /** 主色（按钮/进度环/对勾） */
  primary: string
  /** 主色稍浅（渐变起始） */
  primaryLight: string
  /** 主色 RGB（用于背景光晕的 rgba） */
  primaryRgb: string
  /** 副色 RGB（用于副光晕） */
  secondaryRgb: string
  /** 强调金色（不变，仅 95% 进度时出现） */
  gold: string
  /** 完成仪式叮声音频频率（Hz） */
  dingFreq: number
  /** 主题预览色块 */
  swatch: string
}

export const THEMES: ThemeConfig[] = [
  {
    id: 'azure',
    name: '苍青',
    description: '苹果蓝 · 默认',
    primary: '#0a84ff',
    primaryLight: '#5cb0ff',
    primaryRgb: '10, 132, 255',
    secondaryRgb: '64, 156, 255',
    gold: '#d4b27a',
    dingFreq: 440,
    swatch: 'linear-gradient(135deg, #5cb0ff 0%, #0a84ff 100%)',
  },
  {
    id: 'violet',
    name: '青莲',
    description: '紫罗兰 · 静谧',
    primary: '#8b5cf6',
    primaryLight: '#a78bfa',
    primaryRgb: '139, 92, 246',
    secondaryRgb: '167, 139, 250',
    gold: '#e0c989',
    dingFreq: 523.25,
    swatch: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 100%)',
  },
  {
    id: 'emerald',
    name: '松烟',
    description: '翡翠绿 · 沉静',
    primary: '#10b981',
    primaryLight: '#34d399',
    primaryRgb: '16, 185, 129',
    secondaryRgb: '52, 211, 153',
    gold: '#d4b27a',
    dingFreq: 392,
    swatch: 'linear-gradient(135deg, #34d399 0%, #10b981 100%)',
  },
  {
    id: 'amber',
    name: '蜜蜡',
    description: '暖橙 · 温润',
    primary: '#f59e0b',
    primaryLight: '#fbbf24',
    primaryRgb: '245, 158, 11',
    secondaryRgb: '251, 191, 36',
    gold: '#d4b27a',
    dingFreq: 466.16,
    swatch: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
  },
  {
    id: 'rose',
    name: '胭脂',
    description: '玫瑰金 · 柔和',
    primary: '#ec4899',
    primaryLight: '#f472b6',
    primaryRgb: '236, 72, 153',
    secondaryRgb: '244, 114, 182',
    gold: '#e0c989',
    dingFreq: 493.88,
    swatch: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)',
  },
]

export function getTheme(id: ColorTheme): ThemeConfig {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]
}
