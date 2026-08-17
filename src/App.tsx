import { useState, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import ImmersiveBackground from './components/ImmersiveBackground'
import FocusTimer from './components/FocusTimer'
import RewardOverlay from './components/RewardOverlay'
import BadgePanel from './components/BadgePanel'
import { useFocusStore } from './store/focusStore'

export default function App() {
  const [showBadges, setShowBadges] = useState(false)
  const status = useFocusStore((s) => s.status)
  const stats = useFocusStore((s) => s.stats)
  const elapsedSec = useFocusStore((s) => s.elapsedSec)

  // 主题强度随专注进度增强
  const intensity = status === 'running' ? Math.min(5, 1 + Math.floor(elapsedSec / 600)) : 1

  // 动态文档标题
  useEffect(() => {
    if (status === 'running') {
      const m = Math.floor(elapsedSec / 60)
      const s = elapsedSec % 60
      document.title = `专注中 ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} · 流心`
    } else {
      document.title = '流心 · 专注'
    }
  }, [status, elapsedSec])

  return (
    <div className="relative w-full h-full min-h-screen flex flex-col">
      <ImmersiveBackground intensity={intensity} />

      {/* 顶部栏 */}
      <header className="safe-top px-6 py-5 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          {/* 流心 logo 小图标 */}
          <div className="relative w-8 h-8 flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 64 64" fill="none">
              <defs>
                <linearGradient id="logoG" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#fbbf24" />
                </linearGradient>
              </defs>
              <path
                d="M32 54s-22-12.5-22-28a12 12 0 0 1 22-6.5A12 12 0 0 1 54 26c0 15.5-22 28-22 28z"
                fill="url(#logoG)"
              />
            </svg>
          </div>
          <div>
            <h1 className="font-display text-xl font-semibold text-gradient-gold leading-none">流心</h1>
            <p className="text-[10px] text-liuxin-glow/40 tracking-[0.3em] mt-0.5">LIUXIN</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowBadges(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-full glass hover:bg-white/10 transition-all"
        >
          <span className="text-sm text-liuxin-glow/80">
            勋章 <span className="text-gradient-gold font-display">{stats.unlockedBadges.length}</span>
          </span>
          <span className="text-xs text-liuxin-glow/40">·</span>
          <span className="text-sm text-liuxin-glow/80">
            <span className="text-gradient-gold font-display">{(stats.totalFocusSec / 3600).toFixed(1)}</span> 时
          </span>
        </button>
      </header>

      {/* 主区域 */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10">
        <FocusTimer />
      </main>

      {/* 底部签名 */}
      <footer className="safe-bottom px-6 py-4 text-center relative z-10">
        <p className="text-[10px] text-liuxin-glow/30 tracking-[0.3em]">
          让时间在心中流淌 · by ZhangFan
        </p>
      </footer>

      {/* 奖励覆盖层 */}
      <RewardOverlay />

      {/* 勋章面板 */}
      <AnimatePresence>
        {showBadges && <BadgePanel onClose={() => setShowBadges(false)} />}
      </AnimatePresence>
    </div>
  )
}
