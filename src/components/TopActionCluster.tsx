import { useState, useEffect, useRef, memo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import RealmIndicator from './RealmIndicator'

interface Props {
  unlockedCount: number
  onShowBadges: () => void
  onShowSettings: () => void
}

/** 右上角折叠按钮 —— 点一下展开境界 / 成就 / 设置 */
function TopActionClusterBase({ unlockedCount, onShowBadges, onShowSettings }: Props) {
  const [expanded, setExpanded] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // 点击外部收起
  useEffect(() => {
    if (!expanded) return
    const onDoc = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setExpanded(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('touchstart', onDoc, { passive: true })
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('touchstart', onDoc)
    }
  }, [expanded])

  return (
    <div ref={containerRef} className="relative flex items-center">
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            className="flex items-center gap-2 mr-2"
            initial={{ opacity: 0, x: 8, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 8, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            style={{ transformOrigin: 'right center' }}
          >
            {/* 境界指示器 */}
            <RealmIndicator />

            {/* 成就按钮 */}
            <button
              type="button"
              onClick={() => {
                onShowBadges()
                setExpanded(false)
              }}
              className="flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.07] transition-colors active:scale-[0.98]"
            >
              <span className="text-text-primary font-medium tabular-nums text-[13.5px]">
                {unlockedCount}
              </span>
              <span className="text-text-tertiary text-[12px]">成就</span>
            </button>

            {/* 设置按钮 */}
            <button
              type="button"
              onClick={() => {
                onShowSettings()
                setExpanded(false)
              }}
              className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.07] transition-colors active:scale-[0.98] flex items-center justify-center text-text-secondary hover:text-text-primary"
              aria-label="设置"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" stroke="currentColor" strokeWidth="1.4" />
                <path
                  d="M12.5 8a4.5 4.5 0 0 0-.08-.85l1.3-1.02-1.25-2.16-1.55.62a4.5 4.5 0 0 0-1.47-.85L9.05 1h-2.1l-.4 1.94a4.5 4.5 0 0 0-1.47.85l-1.55-.62L2.28 5.27l1.3 1.02A4.5 4.5 0 0 0 3.5 8c0 .29.03.57.08.85l-1.3 1.02 1.25 2.16 1.55-.62c.43.36.93.64 1.47.85l.4 1.94h2.1l.4-1.94c.54-.21 1.04-.49 1.47-.85l1.55.62 1.25-2.16-1.3-1.02c.05-.28.08-.56.08-.85z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 折叠按钮 —— 三点图标 */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.07] transition-colors active:scale-[0.98] flex items-center justify-center text-text-secondary hover:text-text-primary"
        aria-label={expanded ? '收起菜单' : '展开菜单'}
        aria-expanded={expanded}
      >
        <motion.svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          animate={{ rotate: expanded ? 90 : 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        >
          <circle cx="3" cy="8" r="1.3" fill="currentColor" />
          <circle cx="8" cy="8" r="1.3" fill="currentColor" />
          <circle cx="13" cy="8" r="1.3" fill="currentColor" />
        </motion.svg>
      </button>
    </div>
  )
}

export default memo(TopActionClusterBase)
