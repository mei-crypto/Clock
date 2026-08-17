import { useState, useEffect, useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import ImmersiveBackground from './components/ImmersiveBackground'
import FocusTimer from './components/FocusTimer'
import RewardOverlay from './components/RewardOverlay'
import RealmUpOverlay from './components/RealmUpOverlay'
import RealmIndicator from './components/RealmIndicator'
import BadgePanel from './components/BadgePanel'
import DevTestPanel from './components/DevTestPanel'
import { useFocusStore } from './store/focusStore'

export default function App() {
  const [showBadges, setShowBadges] = useState(false)
  const [showDev, setShowDev] = useState(false)
  const status = useFocusStore((s) => s.status)
  const elapsedSec = useFocusStore((s) => s.elapsedSec)
  const unlockedCount = useFocusStore((s) => s.stats.unlockedBadges.length)

  // —— 开发面板入口：长按 logo 1.5s ——
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const handleLogoDown = () => {
    longPressTimer.current = setTimeout(() => {
      setShowDev(true)
    }, 1500)
  }
  const handleLogoUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  // —— 开发面板入口：Ctrl+Shift+D ——
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        e.preventDefault()
        setShowDev((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // 动态标题
  useEffect(() => {
    if (status === 'running') {
      const m = Math.floor(elapsedSec / 60)
      const s = elapsedSec % 60
      document.title = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} · 流心`
    } else if (status === 'paused') {
      document.title = '已暂停 · 流心'
    } else {
      document.title = '流心 · 专注'
    }
  }, [status, elapsedSec])

  return (
    <div className="relative w-full h-full min-h-screen flex flex-col">
      <ImmersiveBackground running={status === 'running'} />

      {/* 顶部导航栏 */}
      <header className="safe-top px-6 pt-4 pb-2 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2.5">
          {/* 极简 logo — 圆点 + 产品名（长按 1.5s 打开开发面板） */}
          <div
            className="relative w-8 h-8 flex items-center justify-center cursor-pointer"
            onMouseDown={handleLogoDown}
            onMouseUp={handleLogoUp}
            onMouseLeave={handleLogoUp}
            onTouchStart={handleLogoDown}
            onTouchEnd={handleLogoUp}
            title="长按 1.5s 打开测试面板"
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <defs>
                <linearGradient id="dotLogo" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#0a84ff" />
                  <stop offset="100%" stopColor="#409cff" />
                </linearGradient>
              </defs>
              <circle cx="14" cy="14" r="7" fill="url(#dotLogo)" />
              <circle cx="14" cy="14" r="11" fill="none" stroke="rgba(10,132,255,0.2)" strokeWidth="1" />
            </svg>
          </div>
          <div>
            <h1 className="font-display text-[17px] font-semibold text-text-primary tracking-tight leading-none">
              流心
            </h1>
            <p className="text-[10px] text-text-tertiary tracking-[0.25em] mt-1">LIU XIN</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* 境界指示器 */}
          <RealmIndicator />

          {/* 成就按钮 */}
          <button
            type="button"
            onClick={() => setShowBadges(true)}
            className="flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-white/[0.04] border border-white/[0.06] hover:bg-white/[0.07] transition-colors active:scale-[0.98]"
          >
            <span className="text-text-primary font-medium tabular-nums text-[13.5px]">
              {unlockedCount}
            </span>
            <span className="text-text-tertiary text-[12px]">成就</span>
          </button>
        </div>
      </header>

      {/* 主区 */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10">
        <FocusTimer />
      </main>

      {/* 底部签名 */}
      <footer className="safe-bottom px-6 pb-5 pt-2 text-center relative z-10">
        <p className="text-[10.5px] text-text-tertiary/70 tracking-[0.28em]">
          by ZhangFan
        </p>
      </footer>

      {/* 奖励 */}
      <RewardOverlay />

      {/* 境界提升 */}
      <RealmUpOverlay />

      {/* 勋章面板 */}
      <AnimatePresence>
        {showBadges && <BadgePanel onClose={() => setShowBadges(false)} />}
      </AnimatePresence>

      {/* 开发测试面板 */}
      <AnimatePresence>
        {showDev && <DevTestPanel onClose={() => setShowDev(false)} />}
      </AnimatePresence>
    </div>
  )
}
