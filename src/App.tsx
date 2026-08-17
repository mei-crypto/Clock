import { useState, useEffect, useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import ImmersiveBackground from './components/ImmersiveBackground'
import FocusTimer from './components/FocusTimer'
import RewardOverlay from './components/RewardOverlay'
import RealmUpOverlay from './components/RealmUpOverlay'
import RealmIndicator from './components/RealmIndicator'
import BadgePanel from './components/BadgePanel'
import DevTestPanel from './components/DevTestPanel'
import CompletionRitual from './components/CompletionRitual'
import { useFocusStore } from './store/focusStore'

export default function App() {
  const [showBadges, setShowBadges] = useState(false)
  const [showDev, setShowDev] = useState(false)
  const status = useFocusStore((s) => s.status)
  const elapsedSec = useFocusStore((s) => s.elapsedSec)
  const targetSec = useFocusStore((s) => s.targetSec)
  const unlockedCount = useFocusStore((s) => s.stats.unlockedBadges.length)

  // 计算进度，用于背景光晕扩张隐喻
  const progress =
    targetSec > 0
      ? Math.min(1, elapsedSec / targetSec)
      : (elapsedSec % (25 * 60)) / (25 * 60)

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
      <ImmersiveBackground running={status === 'running'} progress={progress} />

      {/* 顶部导航栏 */}
      <header className="safe-top px-6 pt-4 pb-2 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2.5">
          {/* 精致 logo — 流体水滴图标 + 产品名（长按 1.5s 打开开发面板） */}
          <div
            className="relative w-9 h-9 flex items-center justify-center cursor-pointer"
            onMouseDown={handleLogoDown}
            onMouseUp={handleLogoUp}
            onMouseLeave={handleLogoUp}
            onTouchStart={handleLogoDown}
            onTouchEnd={handleLogoUp}
            title="长按 1.5s 打开测试面板"
          >
            <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
              <defs>
                <linearGradient id="logoFluid" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#5cb0ff" />
                  <stop offset="100%" stopColor="#0a84ff" />
                </linearGradient>
                <linearGradient id="logoFluidGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#e8cb9c" />
                  <stop offset="100%" stopColor="#d4b27a" />
                </linearGradient>
              </defs>
              {/* 外环：细线 */}
              <circle cx="17" cy="17" r="15" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.8" />
              {/* 流体水滴：上尖下圆的优雅形状 */}
              <path
                d="M17 6 C 17 6 8 15 8 21 C 8 26 12 29.5 17 29.5 C 22 29.5 26 26 26 21 C 26 15 17 6 17 6 Z"
                fill="url(#logoFluid)"
              />
              {/* 水滴高光 */}
              <ellipse cx="14" cy="19" rx="2.2" ry="3.5" fill="rgba(255,255,255,0.35)" />
            </svg>
          </div>
          {/* 产品名：汉字 + 拼音紧凑组合 */}
          <div className="flex flex-col leading-none">
            <h1 className="font-display text-[18px] font-medium text-text-primary tracking-[0.04em]">
              流心
            </h1>
            <span className="text-[9.5px] text-text-quaternary tracking-[0.35em] uppercase mt-1">
              Liuxin
            </span>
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

      {/* 完成仪式 —— 发光对勾 + 叮声 + 统计 */}
      <CompletionRitual />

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
