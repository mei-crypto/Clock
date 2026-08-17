// 流心 · 类型定义

/** 专注会话状态 */
export type SessionStatus = 'idle' | 'running' | 'paused' | 'completed' | 'interrupted'

/** 专注会话记录 */
export interface FocusSession {
  id: string
  startedAt: number
  endedAt: number
  /** 实际专注秒数 */
  durationSec: number
  /** 设定目标秒数 */
  targetSec: number
  status: SessionStatus
  /** 中断原因（如有） */
  interruptReason?: string
}

/** 奖励里程碑 */
export interface RewardMilestone {
  /** 触发所需专注秒数（单次会话内） */
  thresholdSec: number
  /** 奖励标题 */
  title: string
  /** 奖励描述 */
  description: string
  /** 视觉强度 1-5 */
  intensity: number
}

/** 勋章定义 */
export interface Badge {
  id: string
  name: string
  description: string
  /** 解锁条件描述（供 UI 展示） */
  hint: string
  /** 图标 emoji 或符号 */
  icon: string
  /** 稀有度 */
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  /** 判定函数：根据统计数据返回是否解锁 */
  check: (stats: UserStats) => boolean
}

/** 用户累计统计 */
export interface UserStats {
  /** 累计专注秒数 */
  totalFocusSec: number
  /** 完成会话数 */
  completedSessions: number
  /** 中断会话数 */
  interruptedSessions: number
  /** 最长单次专注秒数 */
  longestSessionSec: number
  /** 连续完成天数 */
  currentStreakDays: number
  /** 历史最长连续天数 */
  bestStreakDays: number
  /** 单日专注秒数（按 YYYY-MM-DD 索引） */
  dailyFocus: Record<string, number>
  /** 已解锁勋章 ID 列表 */
  unlockedBadges: string[]
  /** 已触发的奖励里程碑阈值列表 */
  triggeredRewards: number[]
  /** 最后一次专注日期 YYYY-MM-DD */
  lastFocusDate?: string
}

/** 触发的奖励事件（用于动画播放） */
export interface RewardEvent {
  id: string
  milestone: RewardMilestone
  triggeredAt: number
}

/** 境界提升事件 */
export interface RealmUpEvent {
  id: string
  /** 新境界 ID */
  realmId: number
  /** 旧境界 ID */
  fromRealmId: number
  triggeredAt: number
}

/** 计时器样式枚举 */
export type TimerStyle = 'ring' | 'digit' | 'moon' | 'grid'

/** 配色主题枚举 */
export type ColorTheme = 'azure' | 'violet' | 'emerald' | 'amber' | 'rose'

/** 用户偏好（持久化） */
export interface UserPreferences {
  /** 计时器样式 */
  timerStyle: TimerStyle
  /** 最近使用的目标分钟数（用于自定义输入默认值） */
  lastCustomMinutes: number
  /** 配色主题 */
  colorTheme: ColorTheme
  /** 是否开启完成音效 */
  soundEnabled: boolean
  /** 是否减少动画（弱化背景流动与呼吸） */
  reducedMotion: boolean
}
