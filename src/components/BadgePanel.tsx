import { motion } from 'framer-motion'
import { BADGES, RARITY_COLORS } from '../data/badges'
import { useFocusStore } from '../store/focusStore'
import type { Badge } from '../types'

function formatHours(sec: number): string {
  return (sec / 3600).toFixed(1)
}

function BadgeCard({ badge, unlocked }: { badge: Badge; unlocked: boolean }) {
  const colors = RARITY_COLORS[badge.rarity]
  return (
    <motion.div
      className="relative flex flex-col items-center p-4 rounded-2xl border transition-all"
      style={{
        background: unlocked ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)',
        borderColor: unlocked ? colors.ring : 'rgba(255,255,255,0.06)',
        boxShadow: unlocked ? `0 0 20px ${colors.glow}` : 'none',
      }}
      whileHover={{ scale: 1.03 }}
    >
      {/* 图标 */}
      <div
        className="relative flex items-center justify-center w-14 h-14 rounded-full mb-3"
        style={{
          background: unlocked ? `radial-gradient(circle, ${colors.glow} 0%, transparent 70%)` : 'rgba(255,255,255,0.04)',
          border: `1.5px solid ${unlocked ? colors.ring : 'rgba(255,255,255,0.1)'}`,
        }}
      >
        <span
          className="text-2xl"
          style={{
            color: unlocked ? colors.text : 'rgba(255,255,255,0.2)',
            filter: unlocked ? `drop-shadow(0 0 8px ${colors.glow})` : 'none',
          }}
        >
          {unlocked ? badge.icon : '？'}
        </span>
        {unlocked && badge.rarity === 'legendary' && (
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ border: `1px solid ${colors.ring}` }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </div>

      {/* 名称 */}
      <span
        className="font-display text-base mb-1"
        style={{ color: unlocked ? colors.text : 'rgba(255,255,255,0.3)' }}
      >
        {unlocked ? badge.name : '？？？'}
      </span>

      {/* 描述 / 提示 */}
      <span className="text-[11px] text-center text-liuxin-glow/50 leading-relaxed min-h-[32px]">
        {unlocked ? badge.description : badge.hint}
      </span>

      {/* 稀有度标签 */}
      <span
        className="mt-2 px-2 py-0.5 rounded-full text-[9px] tracking-widest uppercase"
        style={{
          color: unlocked ? colors.ring : 'rgba(255,255,255,0.2)',
          border: `1px solid ${unlocked ? colors.ring : 'rgba(255,255,255,0.1)'}`,
        }}
      >
        {badge.rarity}
      </span>
    </motion.div>
  )
}

/** 勋章面板 */
export default function BadgePanel({ onClose }: { onClose: () => void }) {
  const stats = useFocusStore((s) => s.stats)
  const unlockedSet = new Set(stats.unlockedBadges)
  const unlockedCount = BADGES.filter((b) => unlockedSet.has(b.id)).length

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-liuxin-deep/80 backdrop-blur-md" onClick={onClose} />

      <motion.div
        className="relative w-full max-w-2xl max-h-[85vh] glass-strong rounded-t-3xl sm:rounded-3xl flex flex-col"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
      >
        {/* 头部 */}
        <div className="px-6 pt-6 pb-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl text-gradient-gold">勋章殿</h2>
              <p className="text-xs text-liuxin-glow/50 mt-1 tracking-wider">
                已解锁 {unlockedCount} / {BADGES.length} · 累计 {formatHours(stats.totalFocusSec)} 小时
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full glass flex items-center justify-center text-liuxin-glow/70 hover:bg-white/10"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 勋章网格 */}
        <div className="flex-1 overflow-y-auto scroll-area px-5 py-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {BADGES.map((b) => (
              <BadgeCard key={b.id} badge={b} unlocked={unlockedSet.has(b.id)} />
            ))}
          </div>
        </div>

        {/* 底部统计摘要 */}
        <div className="px-6 py-4 border-t border-white/10 grid grid-cols-3 gap-3 text-center">
          <div>
            <div className="font-display text-lg text-gradient-violet">{stats.completedSessions}</div>
            <div className="text-[10px] text-liuxin-glow/40 tracking-wider">完成次数</div>
          </div>
          <div>
            <div className="font-display text-lg text-gradient-violet">{stats.bestStreakDays}</div>
            <div className="text-[10px] text-liuxin-glow/40 tracking-wider">最长连续</div>
          </div>
          <div>
            <div className="font-display text-lg text-gradient-violet">
              {formatHours(stats.longestSessionSec)}
            </div>
            <div className="text-[10px] text-liuxin-glow/40 tracking-wider">最长单次(时)</div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
