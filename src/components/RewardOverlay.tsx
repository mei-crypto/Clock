import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFocusStore } from '../store/focusStore'
import type { RewardEvent } from '../types'

/** 奖励通知 —— 鸿蒙/苹果 Banner 风格：顶部滑入，静默消散 */
export default function RewardOverlay() {
  const pendingRewards = useFocusStore((s) => s.pendingRewards)
  const consumeReward = useFocusStore((s) => s.consumeReward)
  const [current, setCurrent] = useState<RewardEvent | null>(null)

  useEffect(() => {
    if (!current && pendingRewards.length > 0) {
      const next = consumeReward()
      if (next) setCurrent(next)
    }
  }, [pendingRewards, current, consumeReward])

  useEffect(() => {
    if (!current) return
    // 3.4s 后自动消失
    const t = setTimeout(() => setCurrent(null), 3400)
    return () => clearTimeout(t)
  }, [current])

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          key={current.id}
          className="fixed inset-x-0 top-0 z-50 flex justify-center pointer-events-none safe-top"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* 极轻微的全屏淡光（最低强度） */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at 50% 20%, rgba(10,132,255,0.04) 0%, transparent 55%)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2.4, ease: 'easeOut' }}
          />

          <motion.div
            className="relative mt-4 mx-4 max-w-[380px] w-full"
            initial={{ y: -60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -60, opacity: 0, scale: 0.98 }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 24,
            }}
          >
            <div className="flex items-center gap-4 px-4 py-3.5 rounded-[22px] bg-ink-card/90 backdrop-blur-2xl border border-white/[0.07] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]">
              {/* 左侧：小进度环图标 */}
              <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
                <svg width="44" height="44" viewBox="0 0 44 44" className="absolute">
                  <circle cx="22" cy="22" r="19" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
                  <circle
                    cx="22"
                    cy="22"
                    r="19"
                    fill="none"
                    stroke="#d4b27a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 19}
                    strokeDashoffset={2 * Math.PI * 19 * (1 - Math.min(1, current.milestone.intensity / 5))}
                    transform="rotate(-90 22 22)"
                  />
                </svg>
                <span className="relative text-accent-gold text-[15px] font-semibold">
                  {current.milestone.intensity}
                </span>
              </div>

              {/* 右侧文案 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-[16px] font-medium text-text-primary">
                    {current.milestone.title}
                  </span>
                  <span className="text-[11px] text-text-tertiary tracking-wider">
                    · 里程碑
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] leading-snug text-text-secondary line-clamp-2">
                  {current.milestone.description}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
