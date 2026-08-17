import { useEffect, useState, memo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFocusStore } from '../store/focusStore'
import { REALMS } from '../data/realms'
import type { RealmUpEvent } from '../types'

/** 境界提升覆盖层 —— 顶部中央 banner，比奖励稍隆重，但仍然静默 */
function RealmUpOverlayBase() {
  const pendingRealmUps = useFocusStore((s) => s.pendingRealmUps)
  const consumeRealmUp = useFocusStore((s) => s.consumeRealmUp)
  const [current, setCurrent] = useState<RealmUpEvent | null>(null)

  useEffect(() => {
    if (!current && pendingRealmUps.length > 0) {
      const next = consumeRealmUp()
      if (next) setCurrent(next)
    }
  }, [pendingRealmUps, current, consumeRealmUp])

  useEffect(() => {
    if (!current) return
    // 4.2s 后自动消失（比奖励稍长一点，凸显重要性）
    const t = setTimeout(() => setCurrent(null), 4200)
    return () => clearTimeout(t)
  }, [current])

  const realm = current ? REALMS.find((r) => r.id === current.realmId) : null
  const fromRealm = current ? REALMS.find((r) => r.id === current.fromRealmId) : null

  return (
    <AnimatePresence>
      {current && realm && (
        <motion.div
          key={current.id}
          className="fixed inset-0 z-[55] flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* 极轻全屏淡光，使用境界色 */}
          <motion.div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at 50% 50%, ${realm.color}22 0%, transparent 55%)`,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2.6, ease: 'easeOut' }}
          />

          {/* 中央卡片 */}
          <motion.div
            className="relative flex flex-col items-center max-w-sm mx-6 px-8 py-7 rounded-[28px] bg-ink-card/92 backdrop-blur-2xl border border-white/[0.08] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]"
            initial={{ y: 30, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -30, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 240, damping: 24 }}
          >
            {/* 顶部标签 */}
            <span className="text-[10.5px] tracking-[0.5em] uppercase text-text-tertiary mb-4">
              境界提升
            </span>

            {/* 大图标 */}
            <motion.div
              className="relative flex items-center justify-center w-20 h-20 mb-4"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 200, damping: 16 }}
            >
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${realm.color}33 0%, transparent 70%)`,
                }}
              />
              <span
                className="relative font-display text-[44px] leading-none"
                style={{ color: realm.color, textShadow: `0 0 30px ${realm.color}99` }}
              >
                {realm.icon}
              </span>
            </motion.div>

            {/* 境界名 */}
            <motion.h2
              className="font-display text-[28px] font-semibold leading-none mb-2"
              style={{ color: realm.color }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              {realm.name}
            </motion.h2>

            {/* 副标题 */}
            <motion.p
              className="text-[12px] text-text-tertiary tracking-[0.3em] mb-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.5 }}
            >
              {realm.title}
            </motion.p>

            {/* 诗意描述 */}
            <motion.p
              className="text-[13.5px] text-text-secondary leading-relaxed text-center max-w-[260px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.5 }}
            >
              {realm.description}
            </motion.p>

            {/* 来源→目标 */}
            {fromRealm && (
              <motion.div
                className="mt-5 flex items-center gap-2 text-[11px] text-text-tertiary"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55, duration: 0.5 }}
              >
                <span style={{ color: fromRealm.color }}>{fromRealm.name}</span>
                <span>→</span>
                <span style={{ color: realm.color }}>{realm.name}</span>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default memo(RealmUpOverlayBase)
