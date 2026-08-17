import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { FocusSession, RewardEvent, SessionStatus, UserStats } from '../types'
import { BADGES, REWARD_MILESTONES } from '../data/badges'

/** 获取今日日期键 YYYY-MM-DD */
function todayKey(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** 计算两个日期键相差天数（b - a） */
function daysBetween(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00')
  const db = new Date(b + 'T00:00:00')
  return Math.round((db.getTime() - da.getTime()) / 86400000)
}

/** 判断昨日键 */
function yesterdayKey(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** 默认统计 */
function defaultStats(): UserStats {
  return {
    totalFocusSec: 0,
    completedSessions: 0,
    interruptedSessions: 0,
    longestSessionSec: 0,
    currentStreakDays: 0,
    bestStreakDays: 0,
    dailyFocus: {},
    unlockedBadges: [],
    triggeredRewards: [],
  }
}

interface FocusStore {
  // —— 运行时状态 ——
  status: SessionStatus
  /** 当前会话已专注秒数 */
  elapsedSec: number
  /** 当前会话目标秒数（0 = 正计时模式） */
  targetSec: number
  /** 会话开始时间戳 */
  sessionStartAt: number | null
  /** 最近一次完成的会话 */
  lastSession: FocusSession | null
  /** 待播放的奖励事件队列 */
  pendingRewards: RewardEvent[]
  /** 本会话内已触发的里程碑阈值（避免重复触发） */
  sessionTriggered: number[]

  // —— 持久化统计 ——
  stats: UserStats

  // —— 历史 ——
  history: FocusSession[]

  // —— 动作 ——
  /** 开始会话，targetSec 为 0 表示正计时 */
  startSession: (targetSec: number) => void
  /** 计时 tick，返回本次 tick 新触发的奖励事件 */
  tick: () => RewardEvent[]
  /** 暂停 */
  pause: () => void
  /** 恢复 */
  resume: () => void
  /** 主动结束（视为完成） */
  finish: () => FocusSession | null
  /** 中断 */
  interrupt: (reason?: string) => FocusSession | null
  /** 重置当前会话（未开始时） */
  reset: () => void
  /** 消费一个奖励事件 */
  consumeReward: () => RewardEvent | undefined
  /** 重算并返回新解锁的勋章 ID 列表 */
  recheckBadges: () => string[]
  /** 清空所有数据（开发用） */
  clearAll: () => void
}

export const useFocusStore = create<FocusStore>()(
  persist(
    (set, get) => ({
      status: 'idle',
      elapsedSec: 0,
      targetSec: 25 * 60,
      sessionStartAt: null,
      lastSession: null,
      pendingRewards: [],
      sessionTriggered: [],
      stats: defaultStats(),
      history: [],

      startSession: (targetSec) => {
        if (get().status !== 'idle') return
        set({
          status: 'running',
          elapsedSec: 0,
          targetSec,
          sessionStartAt: Date.now(),
          sessionTriggered: [],
        })
      },

      tick: () => {
        const state = get()
        if (state.status !== 'running') return []

        const newElapsed = state.elapsedSec + 1
        const newRewards: RewardEvent[] = []

        // 检查里程碑触发
        for (const m of REWARD_MILESTONES) {
          if (newElapsed >= m.thresholdSec && !state.sessionTriggered.includes(m.thresholdSec)) {
            const evt: RewardEvent = {
              id: `rwd_${Date.now()}_${m.thresholdSec}`,
              milestone: m,
              triggeredAt: Date.now(),
            }
            newRewards.push(evt)
          }
        }

        // 倒计时模式：到达目标自动完成
        let newStatus: SessionStatus = 'running'
        if (state.targetSec > 0 && newElapsed >= state.targetSec) {
          newStatus = 'completed'
        }

        set({
          elapsedSec: newElapsed,
          sessionTriggered: [...state.sessionTriggered, ...newRewards.map((r) => r.milestone.thresholdSec)],
          pendingRewards: [...state.pendingRewards, ...newRewards],
          status: newStatus,
        })

        // 若完成，结算会话
        if (newStatus === 'completed') {
          get().finish()
        }

        return newRewards
      },

      pause: () => {
        if (get().status === 'running') set({ status: 'paused' })
      },

      resume: () => {
        if (get().status === 'paused') set({ status: 'running' })
      },

      finish: () => {
        const state = get()
        if (state.status === 'idle' || !state.sessionStartAt) return null

        const session: FocusSession = {
          id: `s_${state.sessionStartAt}`,
          startedAt: state.sessionStartAt,
          endedAt: Date.now(),
          durationSec: state.elapsedSec,
          targetSec: state.targetSec,
          status: 'completed',
        }

        // 更新统计
        const stats = { ...state.stats }
        stats.totalFocusSec += session.durationSec
        stats.completedSessions += 1
        stats.longestSessionSec = Math.max(stats.longestSessionSec, session.durationSec)

        const tk = todayKey()
        stats.dailyFocus = { ...stats.dailyFocus, [tk]: (stats.dailyFocus[tk] || 0) + session.durationSec }

        // 连续天数计算
        if (stats.lastFocusDate) {
          const diff = daysBetween(stats.lastFocusDate, tk)
          if (diff === 1) {
            stats.currentStreakDays += 1
          } else if (diff > 1) {
            stats.currentStreakDays = 1
          }
          // diff === 0 表示同一天，不变
        } else {
          stats.currentStreakDays = 1
        }
        stats.bestStreakDays = Math.max(stats.bestStreakDays, stats.currentStreakDays)
        stats.lastFocusDate = tk

        // 重算勋章
        const newlyUnlocked: string[] = []
        for (const b of BADGES) {
          if (!stats.unlockedBadges.includes(b.id) && b.check(stats)) {
            newlyUnlocked.push(b.id)
          }
        }
        if (newlyUnlocked.length) {
          stats.unlockedBadges = [...stats.unlockedBadges, ...newlyUnlocked]
        }

        set({
          status: 'idle',
          lastSession: session,
          sessionStartAt: null,
          elapsedSec: 0,
          sessionTriggered: [],
          stats,
          history: [session, ...state.history].slice(0, 200),
        })

        return session
      },

      interrupt: (reason) => {
        const state = get()
        if (state.status === 'idle' || !state.sessionStartAt) return null

        // 累计超过 60 秒才记录为一次中断会话
        const session: FocusSession | null =
          state.elapsedSec >= 60
            ? {
                id: `s_${state.sessionStartAt}`,
                startedAt: state.sessionStartAt,
                endedAt: Date.now(),
                durationSec: state.elapsedSec,
                targetSec: state.targetSec,
                status: 'interrupted',
                interruptReason: reason,
              }
            : null

        const stats = { ...state.stats }
        if (session) {
          stats.totalFocusSec += session.durationSec
          stats.interruptedSessions += 1
          const tk = todayKey()
          stats.dailyFocus = { ...stats.dailyFocus, [tk]: (stats.dailyFocus[tk] || 0) + session.durationSec }
          stats.lastFocusDate = tk
        }

        set({
          status: 'idle',
          lastSession: session,
          sessionStartAt: null,
          elapsedSec: 0,
          sessionTriggered: [],
          stats,
          history: session ? [session, ...state.history].slice(0, 200) : state.history,
        })

        return session
      },

      reset: () => {
        if (get().status !== 'idle') return
        set({ elapsedSec: 0, targetSec: 25 * 60, sessionTriggered: [] })
      },

      consumeReward: () => {
        const state = get()
        if (state.pendingRewards.length === 0) return undefined
        const [first, ...rest] = state.pendingRewards
        set({ pendingRewards: rest })
        return first
      },

      recheckBadges: () => {
        const state = get()
        const stats = state.stats
        const newlyUnlocked: string[] = []
        for (const b of BADGES) {
          if (!stats.unlockedBadges.includes(b.id) && b.check(stats)) {
            newlyUnlocked.push(b.id)
          }
        }
        if (newlyUnlocked.length) {
          set({ stats: { ...stats, unlockedBadges: [...stats.unlockedBadges, ...newlyUnlocked] } })
        }
        return newlyUnlocked
      },

      clearAll: () => {
        set({
          status: 'idle',
          elapsedSec: 0,
          targetSec: 25 * 60,
          sessionStartAt: null,
          lastSession: null,
          pendingRewards: [],
          sessionTriggered: [],
          stats: defaultStats(),
          history: [],
        })
      },
    }),
    {
      name: 'liuxin-focus-v1',
      storage: createJSONStorage(() => localStorage),
      // 只持久化统计与历史，运行时状态每次重置
      partialize: (s) => ({
        stats: s.stats,
        history: s.history,
        targetSec: s.targetSec,
      }),
    }
  )
)

export { todayKey, yesterdayKey, daysBetween }
