import type { Badge, RewardMilestone } from '../types'

/**
 * 奖励里程碑 - 单次会话内累计专注时长触发
 * 每达成一个里程碑，播放对应强度的奖励动画
 */
export const REWARD_MILESTONES: RewardMilestone[] = [
  {
    thresholdSec: 5 * 60,
    title: '初露',
    description: '五分钟的微光，心已开始沉淀。',
    intensity: 1,
  },
  {
    thresholdSec: 15 * 60,
    title: '聚流',
    description: '十五分钟，思绪汇成一道流。',
    intensity: 2,
  },
  {
    thresholdSec: 25 * 60,
    title: '入定',
    description: '二十五分钟，世界退到身后。',
    intensity: 3,
  },
  {
    thresholdSec: 50 * 60,
    title: '忘我',
    description: '五十分钟，时间在此凝固。',
    intensity: 4,
  },
  {
    thresholdSec: 90 * 60,
    title: '通明',
    description: '九十分钟，心如明镜，万象自来。',
    intensity: 5,
  },
]

/**
 * 勋章定义 - 多维度积累解锁
 * 判定函数基于 UserStats 实时计算
 */
export const BADGES: Badge[] = [
  // —— 共通 · 起步 ——
  {
    id: 'first_breath',
    name: '初息',
    description: '完成第一次专注。',
    hint: '完成 1 次专注会话',
    icon: '◇',
    rarity: 'common',
    check: (s) => s.completedSessions >= 1,
  },
  {
    id: 'ten_sessions',
    name: '笃行',
    description: '完成十次专注。',
    hint: '完成 10 次专注会话',
    icon: '◆',
    rarity: 'common',
    check: (s) => s.completedSessions >= 10,
  },
  {
    id: 'fifty_sessions',
    name: '不辍',
    description: '完成五十次专注。',
    hint: '完成 50 次专注会话',
    icon: '◈',
    rarity: 'rare',
    check: (s) => s.completedSessions >= 50,
  },
  // —— 时长 · 累积 ——
  {
    id: 'one_hour_total',
    name: '点滴',
    description: '累计专注一小时。',
    hint: '累计专注 1 小时',
    icon: '◐',
    rarity: 'common',
    check: (s) => s.totalFocusSec >= 3600,
  },
  {
    id: 'ten_hours_total',
    name: '溪流',
    description: '累计专注十小时。',
    hint: '累计专注 10 小时',
    icon: '◑',
    rarity: 'rare',
    check: (s) => s.totalFocusSec >= 36000,
  },
  {
    id: 'hundred_hours_total',
    name: '江河',
    description: '累计专注一百小时。',
    hint: '累计专注 100 小时',
    icon: '◒',
    rarity: 'epic',
    check: (s) => s.totalFocusSec >= 360000,
  },
  // —— 单次 · 极致 ——
  {
    id: 'long_25',
    name: '入定者',
    description: '单次专注满 25 分钟。',
    hint: '单次专注 ≥ 25 分钟',
    icon: '✦',
    rarity: 'rare',
    check: (s) => s.longestSessionSec >= 25 * 60,
  },
  {
    id: 'long_50',
    name: '忘我者',
    description: '单次专注满 50 分钟。',
    hint: '单次专注 ≥ 50 分钟',
    icon: '✧',
    rarity: 'epic',
    check: (s) => s.longestSessionSec >= 50 * 60,
  },
  {
    id: 'long_90',
    name: '通明者',
    description: '单次专注满 90 分钟。',
    hint: '单次专注 ≥ 90 分钟',
    icon: '✺',
    rarity: 'legendary',
    check: (s) => s.longestSessionSec >= 90 * 60,
  },
  // —— 连续 · 毅力 ——
  {
    id: 'streak_3',
    name: '三昧',
    description: '连续三天专注。',
    hint: '连续 3 天完成专注',
    icon: '▲',
    rarity: 'common',
    check: (s) => s.bestStreakDays >= 3,
  },
  {
    id: 'streak_7',
    name: '七曜',
    description: '连续七天专注。',
    hint: '连续 7 天完成专注',
    icon: '⬢',
    rarity: 'rare',
    check: (s) => s.bestStreakDays >= 7,
  },
  {
    id: 'streak_30',
    name: '月轮',
    description: '连续三十天专注。',
    hint: '连续 30 天完成专注',
    icon: '◉',
    rarity: 'legendary',
    check: (s) => s.bestStreakDays >= 30,
  },
  // —— 单日 · 突破 ——
  {
    id: 'day_2h',
    name: '双时',
    description: '单日专注满两小时。',
    hint: '单日累计 ≥ 2 小时',
    icon: '❖',
    rarity: 'rare',
    check: (s) => Object.values(s.dailyFocus).some((v) => v >= 2 * 3600),
  },
  {
    id: 'day_4h',
    name: '四境',
    description: '单日专注满四小时。',
    hint: '单日累计 ≥ 4 小时',
    icon: '✷',
    rarity: 'epic',
    check: (s) => Object.values(s.dailyFocus).some((v) => v >= 4 * 3600),
  },
]

/** 稀有度配色（用于 UI 展示） */
export const RARITY_COLORS: Record<Badge['rarity'], { ring: string; glow: string; text: string }> = {
  common: { ring: '#94a3b8', glow: 'rgba(148,163,184,0.5)', text: '#cbd5e1' },
  rare: { ring: '#60a5fa', glow: 'rgba(96,165,250,0.6)', text: '#bfdbfe' },
  epic: { ring: '#c084fc', glow: 'rgba(192,132,252,0.7)', text: '#e9d5ff' },
  legendary: { ring: '#fbbf24', glow: 'rgba(251,191,36,0.8)', text: '#fde68a' },
}
