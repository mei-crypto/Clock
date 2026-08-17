import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
  FocusSession,
  RealmUpEvent,
  RewardEvent,
  SessionStatus,
  TimerStyle,
  UserPreferences,
  UserStats,
} from '../types'
import { BADGES, REWARD_MILESTONES } from '../data/badges'
import { getRealmBySec, REALMS as REALMS_LIST, type Realm } from '../data/realms'
import { pickQuote, type Quote } from '../data/quotes'

/** 开发测试场景 */
export type DevScenario =
  | 'novice'
  | 'advanced'
  | 'master'
  | 'completionist'
  | 'rewards'
  | 'clean'
  | 'realm_jump'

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

/** 默认偏好 */
function defaultPrefs(): UserPreferences {
  return {
    timerStyle: 'ring',
    lastCustomMinutes: 25,
    colorTheme: 'azure',
    soundEnabled: true,
    reducedMotion: false,
  }
}

interface FocusStore {
  // —— 运行时状态 ——
  status: SessionStatus
  /** 当前会话已专注秒数 */
  elapsedSec: number
  /** 当前会话目标秒数（0 = 正计时模式） */
  targetSec: number
  /** 会话开始时间戳（墙钟，用于后台节流校准） */
  sessionStartAt: number | null
  /** 暂停时刻时间戳（运行时） */
  pausedAt: number | null
  /** 本会话累计暂停毫秒数（用于校准真实专注时长） */
  pausedDurationMs: number
  /** 当前会话的名言（开始时按主题随机挑选） */
  currentQuote: Quote | null
  /** 最近一次完成的会话 */
  lastSession: FocusSession | null
  /** 待播放的奖励事件队列 */
  pendingRewards: RewardEvent[]
  /** 待播放的境界提升事件队列 */
  pendingRealmUps: RealmUpEvent[]
  /** 本会话内已触发的里程碑阈值（避免重复触发） */
  sessionTriggered: number[]

  // —— 持久化统计 ——
  stats: UserStats

  // —— 用户偏好（持久化） ——
  prefs: UserPreferences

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
  /** 消费一个境界提升事件 */
  consumeRealmUp: () => RealmUpEvent | undefined
  /** 重算并返回新解锁的勋章 ID 列表 */
  recheckBadges: () => string[]
  /** 清空所有数据（开发用） */
  clearAll: () => void

  // —— 偏好 ——
  /** 更新计时器样式 */
  setTimerStyle: (style: TimerStyle) => void
  /** 更新最近使用的自定义分钟数 */
  setLastCustomMinutes: (min: number) => void
  /** 更新配色主题（idle 状态下会顺带刷新当前名言以匹配新主题调性） */
  setColorTheme: (theme: import('../types').ColorTheme) => void
  /** 切换声音开关 */
  setSoundEnabled: (enabled: boolean) => void
  /** 切换减少动画 */
  setReducedMotion: (reduced: boolean) => void
  /** 获取当前境界（基于 stats.totalFocusSec） */
  getCurrentRealm: () => Realm
  /** 重新挑选一条当前主题的名言（仅 idle 状态生效，避免专注中打断） */
  refreshQuote: () => void

  // —— 开发测试 ——
  /** 注入模拟统计场景，返回结算报告 */
  devInject: (scenario: DevScenario) => DevReport
  /** 把所有里程碑奖励依次入队（用于测试弹窗） */
  devEnqueueAllRewards: () => void
}

/** 开发注入结算报告 */
export interface DevReport {
  scenario: DevScenario
  stats: UserStats
  newlyUnlockedBadges: string[]
  totalBadges: number
  queuedRewards: number
}

export const useFocusStore = create<FocusStore>()(
  persist(
    (set, get) => ({
      status: 'idle',
      elapsedSec: 0,
      targetSec: 25 * 60,
      sessionStartAt: null,
      pausedAt: null,
      pausedDurationMs: 0,
      currentQuote: null,
      lastSession: null,
      pendingRewards: [],
      pendingRealmUps: [],
      sessionTriggered: [],
      stats: defaultStats(),
      prefs: defaultPrefs(),
      history: [],

      startSession: (targetSec) => {
        if (get().status !== 'idle') return
        // 若 idle 时没有名言（首次启动），挑一句；否则保留当前名言，整段会话不变
        const quote = get().currentQuote ?? pickQuote(get().prefs.colorTheme)
        set({
          status: 'running',
          elapsedSec: 0,
          targetSec,
          sessionStartAt: Date.now(),
          pausedAt: null,
          pausedDurationMs: 0,
          currentQuote: quote,
          sessionTriggered: [],
        })
      },

      tick: () => {
        const state = get()
        if (state.status !== 'running' || !state.sessionStartAt) return []

        // 基于墙钟校准 elapsedSec —— 防止后台 setInterval 被节流导致少累加
        const now = Date.now()
        const realElapsedMs = now - state.sessionStartAt - state.pausedDurationMs
        const realElapsed = Math.max(0, Math.floor(realElapsedMs / 1000))
        // 取较大值：正常情况 realElapsed === elapsedSec + 1；后台回来时 realElapsed 会跳跃
        const newElapsed = Math.max(state.elapsedSec + 1, realElapsed)
        const newRewards: RewardEvent[] = []

        // 检查里程碑触发（跳跃时也能正确触发所有跨过的阈值）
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
        if (get().status === 'running') {
          set({ status: 'paused', pausedAt: Date.now() })
        }
      },

      resume: () => {
        const state = get()
        if (state.status !== 'paused') return
        const addMs = state.pausedAt ? Date.now() - state.pausedAt : 0
        set({
          status: 'running',
          pausedAt: null,
          pausedDurationMs: state.pausedDurationMs + addMs,
        })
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

        // 境界提升检测
        const newRealmUps: RealmUpEvent[] = []
        const beforeRealm = getRealmBySec(state.stats.totalFocusSec)
        const afterRealm = getRealmBySec(stats.totalFocusSec)
        if (afterRealm.id > beforeRealm.id) {
          newRealmUps.push({
            id: `rup_${Date.now()}`,
            realmId: afterRealm.id,
            fromRealmId: beforeRealm.id,
            triggeredAt: Date.now(),
          })
        }

        set({
          status: 'idle',
          lastSession: session,
          sessionStartAt: null,
          pausedAt: null,
          pausedDurationMs: 0,
          elapsedSec: 0,
          sessionTriggered: [],
          // 为下次专注准备一句新名言
          currentQuote: pickQuote(state.prefs.colorTheme),
          stats,
          history: [session, ...state.history].slice(0, 200),
          pendingRealmUps: [...state.pendingRealmUps, ...newRealmUps],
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
        let newRealmUps: RealmUpEvent[] = []
        if (session) {
          const beforeRealm = getRealmBySec(state.stats.totalFocusSec)
          stats.totalFocusSec += session.durationSec
          stats.interruptedSessions += 1
          const tk = todayKey()
          stats.dailyFocus = { ...stats.dailyFocus, [tk]: (stats.dailyFocus[tk] || 0) + session.durationSec }
          stats.lastFocusDate = tk
          // 境界提升检测
          const afterRealm = getRealmBySec(stats.totalFocusSec)
          if (afterRealm.id > beforeRealm.id) {
            newRealmUps = [{
              id: `rup_${Date.now()}`,
              realmId: afterRealm.id,
              fromRealmId: beforeRealm.id,
              triggeredAt: Date.now(),
            }]
          }
        }

        set({
          status: 'idle',
          lastSession: session,
          sessionStartAt: null,
          pausedAt: null,
          pausedDurationMs: 0,
          elapsedSec: 0,
          sessionTriggered: [],
          // 为下次专注准备一句新名言
          currentQuote: pickQuote(state.prefs.colorTheme),
          stats,
          history: session ? [session, ...state.history].slice(0, 200) : state.history,
          pendingRealmUps: [...state.pendingRealmUps, ...newRealmUps],
        })

        return session
      },

      reset: () => {
        if (get().status !== 'idle') return
        set({ elapsedSec: 0, targetSec: 25 * 60, sessionTriggered: [], pausedAt: null, pausedDurationMs: 0 })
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
          pausedAt: null,
          pausedDurationMs: 0,
          lastSession: null,
          pendingRewards: [],
          pendingRealmUps: [],
          sessionTriggered: [],
          stats: defaultStats(),
          history: [],
        })
      },

      // —————— 偏好与境界 ——————

      consumeRealmUp: () => {
        const state = get()
        if (state.pendingRealmUps.length === 0) return undefined
        const [first, ...rest] = state.pendingRealmUps
        set({ pendingRealmUps: rest })
        return first
      },

      setTimerStyle: (style) => {
        set({ prefs: { ...get().prefs, timerStyle: style } })
      },

      setLastCustomMinutes: (min) => {
    const safe = Math.max(1, Math.min(180, Math.floor(min)))
    set({ prefs: { ...get().prefs, lastCustomMinutes: safe } })
  },

  setColorTheme: (theme) => {
    const state = get()
    const patch: Partial<FocusStore> = { prefs: { ...state.prefs, colorTheme: theme } }
    // idle 状态下顺带换一条匹配新主题调性的名言
    if (state.status === 'idle') {
      patch.currentQuote = pickQuote(theme)
    }
    set(patch)
  },

  refreshQuote: () => {
    const state = get()
    if (state.status !== 'idle') return
    set({ currentQuote: pickQuote(state.prefs.colorTheme) })
  },

  setSoundEnabled: (enabled) => {
    set({ prefs: { ...get().prefs, soundEnabled: enabled } })
  },

  setReducedMotion: (reduced) => {
    set({ prefs: { ...get().prefs, reducedMotion: reduced } })
  },

  getCurrentRealm: () => {
    return getRealmBySec(get().stats.totalFocusSec)
  },

      // —————— 开发测试实现 ——————

      devInject: (scenario) => {
        const tk = todayKey()
        const yk = yesterdayKey()
        // 构造一个 7 天连续的 dailyFocus 键
        const buildStreak = (days: number, perDaySec: number): Record<string, number> => {
          const out: Record<string, number> = {}
          for (let i = 0; i < days; i++) {
            const d = new Date()
            d.setDate(d.getDate() - i)
            const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
            out[k] = perDaySec
          }
          return out
        }

        let stats: UserStats
        let history: FocusSession[] = []

        switch (scenario) {
          case 'novice': {
            // 新手：1 次完成，10 分钟，触发初息勋章 + 5 分钟里程碑
            stats = {
              ...defaultStats(),
              totalFocusSec: 10 * 60,
              completedSessions: 1,
              longestSessionSec: 10 * 60,
              currentStreakDays: 1,
              bestStreakDays: 1,
              dailyFocus: { [tk]: 10 * 60 },
              lastFocusDate: tk,
            }
            history = [{
              id: `s_mock_${Date.now()}`,
              startedAt: Date.now() - 10 * 60 * 1000,
              endedAt: Date.now(),
              durationSec: 10 * 60,
              targetSec: 10 * 60,
              status: 'completed',
            }]
            break
          }
          case 'advanced': {
            // 进阶：10 次完成，累计 5 小时，最长 25 分钟，连续 3 天
            const streak = buildStreak(3, 2 * 3600)
            stats = {
              ...defaultStats(),
              totalFocusSec: 5 * 3600,
              completedSessions: 10,
              longestSessionSec: 25 * 60,
              currentStreakDays: 3,
              bestStreakDays: 3,
              dailyFocus: streak,
              lastFocusDate: tk,
            }
            break
          }
          case 'master': {
            // 大师：50 次完成，累计 120 小时，最长 95 分钟，连续 30 天，单日 4 小时
            const streak = buildStreak(30, 4 * 3600)
            stats = {
              ...defaultStats(),
              totalFocusSec: 120 * 3600,
              completedSessions: 50,
              interruptedSessions: 5,
              longestSessionSec: 95 * 60,
              currentStreakDays: 30,
              bestStreakDays: 30,
              dailyFocus: streak,
              lastFocusDate: tk,
            }
            break
          }
          case 'completionist': {
            // 全解锁：直接解锁所有勋章
            stats = {
              ...defaultStats(),
              totalFocusSec: 200 * 3600,
              completedSessions: 100,
              longestSessionSec: 120 * 60,
              currentStreakDays: 35,
              bestStreakDays: 35,
              dailyFocus: { [tk]: 5 * 3600, [yk]: 4 * 3600 },
              lastFocusDate: tk,
              unlockedBadges: BADGES.map((b) => b.id),
            }
            break
          }
          case 'rewards': {
            // 奖励测试：保持当前 stats，仅把所有里程碑入队
            stats = { ...get().stats }
            break
          }
          case 'realm_jump': {
            // 境界跳跃：从当前累计时数 +1 小时，跳到下一境界，触发境界提升
            const beforeRealm = getRealmBySec(get().stats.totalFocusSec)
            const nextRealm = REALMS_LIST.find((r) => r.id === beforeRealm.id + 1)
            const targetSec = nextRealm ? nextRealm.thresholdSec : beforeRealm.thresholdSec
            stats = {
              ...defaultStats(),
              totalFocusSec: targetSec,
              completedSessions: Math.max(1, Math.floor(targetSec / 1800)),
              longestSessionSec: Math.min(90 * 60, targetSec),
              currentStreakDays: Math.max(1, Math.floor(targetSec / 3600 / 2)),
              bestStreakDays: Math.max(1, Math.floor(targetSec / 3600 / 2)),
              dailyFocus: { [tk]: Math.min(5 * 3600, targetSec) },
              lastFocusDate: tk,
            }
            break
          }
          case 'clean':
          default: {
            stats = defaultStats()
            break
          }
        }

        // 重算勋章（除 completionist 已全解锁、clean 是空、rewards 不变）
        let newlyUnlocked: string[] = []
        if (scenario !== 'completionist' && scenario !== 'clean' && scenario !== 'rewards') {
          for (const b of BADGES) {
            if (!stats.unlockedBadges.includes(b.id) && b.check(stats)) {
              newlyUnlocked.push(b.id)
            }
          }
          stats.unlockedBadges = [...stats.unlockedBadges, ...newlyUnlocked]
        }

        // 奖励队列：rewards 场景全入队，novice 入第一个，其它清空
        let pendingRewards: RewardEvent[] = []
        if (scenario === 'rewards') {
          pendingRewards = REWARD_MILESTONES.map((m, i) => ({
            id: `rwd_dev_${Date.now()}_${i}`,
            milestone: m,
            triggeredAt: Date.now() + i * 100,
          }))
        } else if (scenario === 'novice') {
          pendingRewards = [{
            id: `rwd_dev_${Date.now()}_0`,
            milestone: REWARD_MILESTONES[0],
            triggeredAt: Date.now(),
          }]
        }

        // 境界提升检测（realm_jump 场景必触发）
        let pendingRealmUps: RealmUpEvent[] = []
        const beforeRealm = getRealmBySec(get().stats.totalFocusSec)
        const afterRealm = getRealmBySec(stats.totalFocusSec)
        if (afterRealm.id > beforeRealm.id) {
          pendingRealmUps = [{
            id: `rup_dev_${Date.now()}`,
            realmId: afterRealm.id,
            fromRealmId: beforeRealm.id,
            triggeredAt: Date.now(),
          }]
        }

        set({
          status: 'idle',
          elapsedSec: 0,
          sessionStartAt: null,
          lastSession: null,
          sessionTriggered: [],
          stats,
          history,
          pendingRewards,
          pendingRealmUps,
        })

        return {
          scenario,
          stats,
          newlyUnlockedBadges: newlyUnlocked,
          totalBadges: stats.unlockedBadges.length,
          queuedRewards: pendingRewards.length,
        }
      },

      devEnqueueAllRewards: () => {
        const evts: RewardEvent[] = REWARD_MILESTONES.map((m, i) => ({
          id: `rwd_dev_manual_${Date.now()}_${i}`,
          milestone: m,
          triggeredAt: Date.now() + i * 100,
        }))
        set({ pendingRewards: [...get().pendingRewards, ...evts] })
      },
    }),
    {
      name: 'liuxin-focus-v1',
      storage: createJSONStorage(() => localStorage),
      // 持久化：统计 + 历史 + 偏好 + 目标时长
      partialize: (s) => ({
        stats: s.stats,
        history: s.history,
        targetSec: s.targetSec,
        prefs: s.prefs,
      }),
    }
  )
)

export { todayKey, yesterdayKey, daysBetween }
