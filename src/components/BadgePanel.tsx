import { motion } from 'framer-motion'
import { BADGES, RARITY_COLORS } from '../data/badges'
import { useFocusStore } from '../store/focusStore'
import type { Badge } from '../types'

function formatHours(sec: number): string {
  return (sec / 3600).toFixed(1)
}

/** 稀有度在极简系统里转换为灰/蓝/靛/金 四级 */
const RARITY_STYLES: Record<Badge['rarity'], { dot: string; label: string; ring: string; text: string; unlockedTint: string }> = {
  common: {
    dot: 'rgba(161,166,177,0.7)',
    label: '普通',
    ring: 'rgba(255,255,255,0.08)',
    text: 'rgba(242,244,247,0.9)',
    unlockedTint: 'rgba(255,255,255,0.03)',
  },
  rare: {
    dot: '#0a84ff',
    label: '稀有',
    ring: 'rgba(10,132,255,0.25)',
    text: '#9ecdff',
    unlockedTint: 'rgba(10,132,255,0.05)',
  },
  epic: {
    dot: '#bf5af2',
    label: '史诗',
    ring: 'rgba(191,90,242,0.25)',
    text: '#e1befa',
    unlockedTint: 'rgba(191,90,242,0.05)',
  },
  legendary: {
    dot: '#d4b27a',
    label: '传说',
    ring: 'rgba(212,178,122,0.30)',
    text: '#ecd7b4',
    unlockedTint: 'rgba(212,178,122,0.05)',
  },
}

function BadgeRow({ badge, unlocked }: { badge: Badge; unlocked: boolean }) {
  const style = RARITY_STYLES[badge.rarity]
  return (
    <motion.div
      className={`relative flex items-center gap-4 px-4 py-3 rounded-2xl border transition-colors ${
        unlocked ? '' : 'opacity-60'
      }`}
      style={{
        background: unlocked ? style.unlockedTint : 'rgba(255,255,255,0.01)',
        borderColor: unlocked ? style.ring : 'rgba(255,255,255,0.05)',
      }}
      whileHover={{ scale: 1.005, y: -1 }}
    >
      {/* 左侧图标壳 */}
      <div
        className="relative w-12 h-12 shrink-0 flex items-center justify-center rounded-2xl border"
        style={{
          borderColor: unlocked ? style.ring : 'rgba(255,255,255,0.06)',
          background: unlocked ? style.unlockedTint : 'rgba(255,255,255,0.02)',
        }}
      >
        <span
          className="text-[20px]"
          style={{
            color: unlocked ? style.text : 'rgba(255,255,255,0.2)',
          }}
        >
          {unlocked ? badge.icon : '?'}
        </span>
      </div>

      {/* 中间文字 */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="font-display text-[15px] font-medium truncate"
            style={{ color: unlocked ? '#f2f4f7' : 'rgba(242,244,247,0.3)' }}
          >
            {unlocked ? badge.name : '???'}
          </span>
          <span
            className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border"
            style={{
              color: style.dot,
              borderColor: style.ring,
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: style.dot }} />
            {style.label}
          </span>
        </div>
        <p className="mt-1 text-[12.5px] leading-snug text-text-secondary">
          {unlocked ? badge.description : badge.hint}
        </p>
      </div>

      {/* 右侧已解锁标识 */}
      <div className="shrink-0 w-10 flex justify-end">
        {unlocked ? (
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-[11px]"
            style={{
              background: style.unlockedTint,
              border: `1px solid ${style.ring}`,
              color: style.dot,
            }}
          >
            ✓
          </div>
        ) : (
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] border border-white/[0.05] text-text-tertiary">
            🔒
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default function BadgePanel({ onClose }: { onClose: () => void }) {
  const stats = useFocusStore((s) => s.stats)
  const unlockedSet = new Set(stats.unlockedBadges)
  const unlockedCount = BADGES.filter((b) => unlockedSet.has(b.id)).length
  const progressPct = (unlockedCount / BADGES.length) * 100

  // 按稀有度分组
  const grouped: Record<Badge['rarity'], Badge[]> = {
    legendary: [],
    epic: [],
    rare: [],
    common: [],
  }
  for (const b of BADGES) grouped[b.rarity].push(b)

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-ink-deep/70 backdrop-blur-md" onClick={onClose} />

      <motion.div
        className="relative w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden rounded-t-[32px] sm:rounded-[28px] bg-ink-bg border border-white/[0.06] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]"
        initial={{ y: 80, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 80, opacity: 0, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* 顶部条（iOS 抽屉视觉暗示） */}
        <div className="pt-3 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-white/12" />
        </div>

        {/* 头部 */}
        <div className="px-6 pt-4 pb-5">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display text-[22px] font-semibold text-text-primary tracking-tight">
                成就
              </h2>
              <p className="mt-1 text-[13px] text-text-secondary">
                已解锁 {unlockedCount} 枚 · 共 {BADGES.length} 枚
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/[0.05] border border-white/[0.06] flex items-center justify-center text-text-secondary hover:bg-white/[0.09] hover:text-text-primary transition-colors"
              aria-label="关闭"
            >
              ✕
            </button>
          </div>

          {/* 总进度条 */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-[11px] text-text-tertiary mb-1.5">
              <span>收集进度</span>
              <span className="tabular-nums">{progressPct.toFixed(0)}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: 'linear-gradient(90deg, #0a84ff, #d4b27a)',
                }}
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>

          {/* 统计摘要 */}
          <div className="mt-5 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/[0.06] px-3 py-3 bg-white/[0.02]">
              <div className="font-display text-[17px] font-medium text-text-primary tabular-nums">
                {stats.completedSessions}
              </div>
              <div className="mt-0.5 text-[11px] text-text-tertiary">完成次数</div>
            </div>
            <div className="rounded-2xl border border-white/[0.06] px-3 py-3 bg-white/[0.02]">
              <div className="font-display text-[17px] font-medium text-text-primary tabular-nums">
                {stats.bestStreakDays}
              </div>
              <div className="mt-0.5 text-[11px] text-text-tertiary">最长连续</div>
            </div>
            <div className="rounded-2xl border border-white/[0.06] px-3 py-3 bg-white/[0.02]">
              <div className="font-display text-[17px] font-medium text-text-primary tabular-nums">
                {formatHours(stats.longestSessionSec)}
              </div>
              <div className="mt-0.5 text-[11px] text-text-tertiary">最长单次 h</div>
            </div>
          </div>
        </div>

        {/* 分组列表 */}
        <div className="flex-1 overflow-y-auto scroll-area px-5 pb-6 space-y-5">
          {(['legendary', 'epic', 'rare', 'common'] as const).map((rarity) => {
            const list = grouped[rarity]
            if (list.length === 0) return null
            const style = RARITY_STYLES[rarity]
            const uCount = list.filter((b) => unlockedSet.has(b.id)).length
            return (
              <div key={rarity}>
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: style.dot }}
                    />
                    <span className="text-[12px] text-text-secondary tracking-wider">
                      {style.label}
                    </span>
                  </div>
                  <span className="text-[11px] text-text-tertiary tabular-nums">
                    {uCount}/{list.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {list.map((b) => (
                    <BadgeRow key={b.id} badge={b} unlocked={unlockedSet.has(b.id)} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </motion.div>
    </motion.div>
  )
}

// 兼容保留未使用 import，便于后续扩展
void RARITY_COLORS
