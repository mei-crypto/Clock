import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFocusStore } from '../store/focusStore'
import { BADGES, REWARD_MILESTONES } from '../data/badges'
import { REALMS, getRealmBySec, TIER_LABELS } from '../data/realms'
import type { DevReport } from '../store/focusStore'

interface ScenarioOption {
  id: DevReport['scenario']
  name: string
  desc: string
  accent: 'blue' | 'gold' | 'purple' | 'red' | 'green'
}

const SCENARIOS: ScenarioOption[] = [
  {
    id: 'novice',
    name: '新手起步',
    desc: '1 次完成 · 10 分钟 · 触发 1 枚勋章 + 第 1 个奖励',
    accent: 'blue',
  },
  {
    id: 'advanced',
    name: '进阶玩家',
    desc: '10 次完成 · 累计 5 小时 · 最长 25 分钟 · 连续 3 天',
    accent: 'blue',
  },
  {
    id: 'master',
    name: '专注大师',
    desc: '50 次 · 120 小时 · 最长 95 分钟 · 连续 30 天 · 单日 4 小时',
    accent: 'gold',
  },
  {
    id: 'completionist',
    name: '全成就解锁',
    desc: '直接点亮全部 14 枚勋章（传说+史诗+稀有+普通）',
    accent: 'purple',
  },
  {
    id: 'rewards',
    name: '奖励弹窗连播',
    desc: '保持当前进度，依次播放 5 个里程碑奖励动画',
    accent: 'gold',
  },
  {
    id: 'realm_jump',
    name: '境界跃迁',
    desc: '从当前境界直接跳到下一境界，触发境界提升动画',
    accent: 'green',
  },
  {
    id: 'clean',
    name: '清空数据',
    desc: '清除全部统计、历史与勋章（不可恢复）',
    accent: 'red',
  },
]

const ACCENT_COLORS: Record<ScenarioOption['accent'], { text: string; border: string; bg: string }> = {
  blue: { text: '#0a84ff', border: 'rgba(10,132,255,0.3)', bg: 'rgba(10,132,255,0.06)' },
  gold: { text: '#d4b27a', border: 'rgba(212,178,122,0.3)', bg: 'rgba(212,178,122,0.06)' },
  purple: { text: '#bf5af2', border: 'rgba(191,90,242,0.3)', bg: 'rgba(191,90,242,0.06)' },
  red: { text: '#ff6b6b', border: 'rgba(255,107,107,0.3)', bg: 'rgba(255,107,107,0.06)' },
  green: { text: '#34d399', border: 'rgba(52,211,153,0.3)', bg: 'rgba(52,211,153,0.06)' },
}

function formatHours(sec: number): string {
  return (sec / 3600).toFixed(1)
}

export default function DevTestPanel({ onClose }: { onClose: () => void }) {
  const devInject = useFocusStore((s) => s.devInject)
  const devEnqueueAllRewards = useFocusStore((s) => s.devEnqueueAllRewards)
  const stats = useFocusStore((s) => s.stats)
  const [report, setReport] = useState<DevReport | null>(null)
  const [confirmClean, setConfirmClean] = useState(false)

  const currentRealm = getRealmBySec(stats.totalFocusSec)
  const nextRealm = REALMS.find((r) => r.id === currentRealm.id + 1)

  const handleRun = (s: ScenarioOption) => {
    if (s.id === 'clean' && !confirmClean) {
      setConfirmClean(true)
      setTimeout(() => setConfirmClean(false), 3000)
      return
    }
    const r = devInject(s.id)
    setReport(r)
    setConfirmClean(false)
    // rewards 场景额外再触发一次完整队列，保证弹窗连续播放
    if (s.id === 'rewards') {
      devEnqueueAllRewards()
    }
  }

  const close = () => {
    setReport(null)
    onClose()
  }

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-ink-deep/80 backdrop-blur-md" onClick={close} />

      <motion.div
        className="relative w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden rounded-t-[32px] sm:rounded-[28px] bg-ink-bg border border-white/[0.06] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]"
        initial={{ y: 80, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 80, opacity: 0, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* iOS 抽屉暗示条 */}
        <div className="pt-3 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-white/12" />
        </div>

        {/* 头部 */}
        <div className="px-6 pt-4 pb-4 border-b border-white/[0.06]">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent-goldDim text-accent-gold tracking-widest uppercase">
                  DEV
                </span>
                <h2 className="font-display text-[18px] font-semibold text-text-primary">
                  测试控制台
                </h2>
              </div>
              <p className="mt-1 text-[12px] text-text-secondary">
                {stats.unlockedBadges.length}/{BADGES.length} 勋章 · {formatHours(stats.totalFocusSec)} 小时
              </p>
              {/* 当前境界 */}
              <div className="mt-2 flex items-center gap-2 text-[11.5px]">
                <span style={{ color: currentRealm.color }} className="font-display">
                  {currentRealm.icon} {currentRealm.name}
                </span>
                <span className="text-text-tertiary">· {TIER_LABELS[currentRealm.tier]}</span>
                {nextRealm && (
                  <span className="text-text-tertiary">→ {nextRealm.name}</span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.06] flex items-center justify-center text-text-secondary hover:bg-white/[0.09] hover:text-text-primary transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 场景列表 */}
        <div className="flex-1 overflow-y-auto scroll-area px-5 py-4 space-y-2.5">
          {SCENARIOS.map((s) => {
            const c = ACCENT_COLORS[s.accent]
            const isCleanConfirm = s.id === 'clean' && confirmClean
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleRun(s)}
                className="w-full text-left rounded-2xl border px-4 py-3.5 transition-all active:scale-[0.985]"
                style={{
                  background: isCleanConfirm ? ACCENT_COLORS.red.bg : c.bg,
                  borderColor: isCleanConfirm ? ACCENT_COLORS.red.border : c.border,
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-[14.5px] font-medium" style={{ color: c.text }}>
                    {isCleanConfirm ? '再次点击确认清空' : s.name}
                  </span>
                  <span className="text-[18px] text-text-tertiary">→</span>
                </div>
                <p className="mt-1 text-[12px] text-text-secondary leading-snug">{s.desc}</p>
              </button>
            )
          })}

          {/* 单独的「立即播放奖励」按钮 */}
          <button
            type="button"
            onClick={() => devEnqueueAllRewards()}
            className="w-full text-left rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3.5 hover:bg-white/[0.04] transition-colors active:scale-[0.985]"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-[14.5px] font-medium text-text-primary">
                手动触发奖励队列
              </span>
              <span className="text-[18px] text-text-tertiary">→</span>
            </div>
            <p className="mt-1 text-[12px] text-text-secondary">
              不修改数据，直接把 {REWARD_MILESTONES.length} 个里程碑奖励推入队列
            </p>
          </button>
        </div>

        {/* 结算报告 */}
        <AnimatePresence>
          {report && (
            <motion.div
              key="report"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="border-t border-white/[0.06] bg-white/[0.02] overflow-hidden"
            >
              <div className="px-6 py-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[12px] text-text-secondary tracking-wider">
                    注入完成 · {report.scenario}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 mb-3">
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.05] px-3 py-2.5">
                    <div className="font-display text-[16px] font-medium text-text-primary tabular-nums">
                      {report.totalBadges}
                      <span className="text-[11px] text-text-tertiary ml-1">/{BADGES.length}</span>
                    </div>
                    <div className="text-[10.5px] text-text-tertiary mt-0.5">勋章总数</div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.05] px-3 py-2.5">
                    <div className="font-display text-[16px] font-medium text-text-primary tabular-nums">
                      {report.queuedRewards}
                    </div>
                    <div className="text-[10.5px] text-text-tertiary mt-0.5">奖励队列</div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.05] px-3 py-2.5">
                    <div className="font-display text-[16px] font-medium text-text-primary tabular-nums">
                      {formatHours(report.stats.totalFocusSec)}
                    </div>
                    <div className="text-[10.5px] text-text-tertiary mt-0.5">累计小时</div>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.05] px-3 py-2.5">
                    <div className="font-display text-[16px] font-medium text-text-primary tabular-nums">
                      {report.stats.completedSessions}
                    </div>
                    <div className="text-[10.5px] text-text-tertiary mt-0.5">完成次数</div>
                  </div>
                </div>

                {report.newlyUnlockedBadges.length > 0 && (
                  <div>
                    <div className="text-[11px] text-text-tertiary mb-1.5">
                      本次新解锁勋章 · {report.newlyUnlockedBadges.length} 枚
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {report.newlyUnlockedBadges.map((id) => {
                        const b = BADGES.find((x) => x.id === id)
                        if (!b) return null
                        return (
                          <span
                            key={id}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-accent-goldDim border border-accent-gold/30 text-[11px] text-accent-gold"
                          >
                            <span>{b.icon}</span>
                            <span>{b.name}</span>
                          </span>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={close}
                    className="flex-1 h-9 rounded-xl bg-accent-blueDim border border-accent-blue/30 text-accent-blue text-[12.5px] font-medium hover:bg-accent-blue/15 transition-colors"
                  >
                    查看效果
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 底部提示 */}
        <div className="px-6 py-3 border-t border-white/[0.06]">
          <p className="text-[10.5px] text-text-tertiary text-center">
            提示：注入后可点右上角「成就」查看勋章 · 关闭面板查看奖励弹窗
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}
