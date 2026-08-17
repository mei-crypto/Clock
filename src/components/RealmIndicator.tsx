import { memo, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useFocusStore } from '../store/focusStore'
import { getRealmProgress, TIER_LABELS } from '../data/realms'

function formatHours(sec: number): string {
  return (sec / 3600).toFixed(1)
}

/** 顶部境界指示器 —— 显示当前境界、阶段、到下一境界的进度 */
function RealmIndicatorBase() {
  const totalFocusSec = useFocusStore((s) => s.stats.totalFocusSec)
  const { current, next, progress } = useMemo(
    () => getRealmProgress(totalFocusSec),
    [totalFocusSec]
  )

  return (
    <motion.button
      type="button"
      className="flex items-center gap-2.5 h-10 px-3.5 rounded-full bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.07] transition-colors active:scale-[0.98]"
      whileTap={{ scale: 0.97 }}
      title={`${current.title} · ${current.description}`}
    >
      {/* 境界图标 */}
      <span
        className="font-display text-[15px] leading-none"
        style={{ color: current.color, textShadow: `0 0 12px ${current.color}66` }}
      >
        {current.icon}
      </span>

      <div className="flex flex-col items-start leading-none">
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-[13.5px] font-medium text-text-primary">
            {current.name}
          </span>
          <span className="text-[9.5px] text-text-tertiary tracking-wider">
            {TIER_LABELS[current.tier]}
          </span>
        </div>
        {/* 进度细线 */}
        <div className="mt-1 w-16 h-0.5 rounded-full bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{
              width: `${progress * 100}%`,
              background: current.color,
              transition: 'width 0.6s cubic-bezier(0.22,1,0.36,1)',
            }}
          />
        </div>
      </div>

      {/* 距下一境界 */}
      {next && (
        <span className="text-[10.5px] text-text-tertiary tabular-nums leading-none">
          → {next.name}
        </span>
      )}
    </motion.button>
  )
}

export default memo(RealmIndicatorBase)

// 用于其他位置展示当前境界大图
export function RealmBadge() {
  const totalFocusSec = useFocusStore((s) => s.stats.totalFocusSec)
  const { current } = useMemo(() => getRealmProgress(totalFocusSec), [totalFocusSec])
  return (
    <div className="flex items-center gap-2">
      <span
        className="font-display text-[18px] leading-none"
        style={{ color: current.color, textShadow: `0 0 16px ${current.color}66` }}
      >
        {current.icon}
      </span>
      <div className="flex flex-col leading-tight">
        <span className="font-display text-[14px] text-text-primary">{current.name}</span>
        <span className="text-[10px] text-text-tertiary">{formatHours(totalFocusSec)} h</span>
      </div>
    </div>
  )
}
