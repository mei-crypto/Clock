import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFocusStore } from '../store/focusStore'
import type { RewardEvent } from '../types'

/** 奖励覆盖层：消费 pendingRewards 队列，依次播放动画 */
export default function RewardOverlay() {
  const pendingRewards = useFocusStore((s) => s.pendingRewards)
  const consumeReward = useFocusStore((s) => s.consumeReward)
  const [current, setCurrent] = useState<RewardEvent | null>(null)

  // 当队列有新事件且当前无播放时，取一个出来播放
  useEffect(() => {
    if (!current && pendingRewards.length > 0) {
      const next = consumeReward()
      if (next) setCurrent(next)
    }
  }, [pendingRewards, current, consumeReward])

  // 自动消失
  useEffect(() => {
    if (!current) return
    const t = setTimeout(() => setCurrent(null), 3800)
    return () => clearTimeout(t)
  }, [current])

  const intensity = current?.milestone.intensity ?? 0

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          key={current.id}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* 全屏径向爆光 */}
          <motion.div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 50%, rgba(251,191,36,${0.15 + intensity * 0.08}) 0%, rgba(139,92,246,${0.1 + intensity * 0.05}) 30%, transparent 70%)`,
            }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1.5, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />

          {/* 放射光线 */}
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute origin-bottom"
              style={{
                width: 2,
                height: 200,
                background: `linear-gradient(to top, rgba(251,191,36,${0.4 + intensity * 0.1}), transparent)`,
                left: '50%',
                top: '50%',
                marginLeft: -1,
                marginTop: -200,
                transformOrigin: 'bottom center',
                transform: `rotate(${i * 30}deg)`,
              }}
              initial={{ scaleY: 0, opacity: 0 }}
              animate={{ scaleY: 1, opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, delay: i * 0.03, ease: 'easeOut' }}
            />
          ))}

          {/* 中央内容 */}
          <motion.div
            className="relative flex flex-col items-center"
            initial={{ scale: 0.3, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: -30 }}
            transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          >
            {/* 光晕环 */}
            <motion.div
              className="absolute rounded-full"
              style={{
                width: 220,
                height: 220,
                border: `2px solid rgba(251,191,36,${0.4 + intensity * 0.1})`,
                boxShadow: `0 0 ${40 + intensity * 20}px rgba(251,191,36,${0.5 + intensity * 0.1})`,
              }}
              animate={{ scale: [1, 1.3, 1], opacity: [0.8, 0.3, 0] }}
              transition={{ duration: 2, repeat: 2, ease: 'easeOut' }}
            />

            {/* 飘升粒子 */}
            {Array.from({ length: 16 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: 4,
                  height: 4,
                  background: i % 2 === 0 ? '#fbbf24' : '#c4b5fd',
                  boxShadow: '0 0 10px currentColor',
                  left: 0,
                  top: 0,
                }}
                initial={{ x: 0, y: 0, opacity: 0 }}
                animate={{
                  x: (Math.random() - 0.5) * 200,
                  y: -100 - Math.random() * 150,
                  opacity: [0, 1, 0],
                }}
                transition={{ duration: 2.5, delay: i * 0.05, ease: 'easeOut' }}
              />
            ))}

            {/* 文字 */}
            <motion.div
              className="relative z-10 flex flex-col items-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <span className="text-xs tracking-[0.5em] text-liuxin-glow/60 uppercase mb-3">
                里程碑
              </span>
              <span className="font-display text-6xl font-bold text-gradient-gold mb-4">
                {current.milestone.title}
              </span>
              <span className="text-sm text-liuxin-glow/80 max-w-xs text-center leading-relaxed">
                {current.milestone.description}
              </span>
              <span className="mt-4 text-xs text-liuxin-glow/40 tracking-wider">
                {Math.floor(current.milestone.thresholdSec / 60)} 分钟达成
              </span>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
