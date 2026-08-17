import { useState, useEffect, useRef, memo } from 'react'
import { useFocusStore } from '../store/focusStore'

/** 自定义时间设置 + ∞ 自由模式 + 样式切换 */
function TimeSetter() {
  const targetSec = useFocusStore((s) => s.targetSec)
  const prefs = useFocusStore((s) => s.prefs)
  const setTimerStyle = useFocusStore((s) => s.setTimerStyle)
  const setLastCustomMinutes = useFocusStore((s) => s.setLastCustomMinutes)

  const isFree = targetSec === 0
  const [inputMin, setInputMin] = useState(String(prefs.lastCustomMinutes))
  const [showStyleMenu, setShowStyleMenu] = useState(false)
  const styleMenuRef = useRef<HTMLDivElement>(null)

  // 同步外部 targetSec 变化（比如点了快捷建议）
  useEffect(() => {
    if (targetSec > 0) {
      setInputMin(String(Math.round(targetSec / 60)))
    }
  }, [targetSec])

  // 点击外部关闭样式菜单
  useEffect(() => {
    if (!showStyleMenu) return
    const onDoc = (e: MouseEvent) => {
      if (styleMenuRef.current && !styleMenuRef.current.contains(e.target as Node)) {
        setShowStyleMenu(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [showStyleMenu])

  const applyInput = () => {
    const n = parseInt(inputNum(inputMin), 10)
    if (Number.isFinite(n) && n >= 1 && n <= 180) {
      setLastCustomMinutes(n)
      useFocusStore.setState({ targetSec: n * 60 })
    } else {
      // 回退到上一次有效值
      setInputMin(String(prefs.lastCustomMinutes))
    }
  }

  const handleFree = () => {
    useFocusStore.setState({ targetSec: 0 })
  }

  // 快捷建议
  const quickOptions = [10, 25, 45, 60]

  // 当前选中的样式
  const STYLES = [
    { id: 'ring' as const, name: '圆环', icon: '○' },
    { id: 'digit' as const, name: '数字', icon: '⊥' },
    { id: 'moon' as const, name: '月相', icon: '☾' },
    { id: 'grid' as const, name: '网格', icon: '▦' },
  ]

  return (
    <div className="flex flex-col items-center gap-5">
      {/* 时间设置行：自定义输入 + ∞ 自由 */}
      <div className="flex items-center gap-2 p-1.5 rounded-[22px] bg-white/[0.04] border border-white/[0.06] shadow-ring">
        {/* 自定义分钟输入 */}
        <div className="flex items-center gap-1.5 px-3 h-10">
          <input
            type="number"
            min={1}
            max={180}
            value={isFree ? inputMin : inputMin}
            onChange={(e) => setInputMin(e.target.value)}
            onBlur={applyInput}
            onFocus={(e) => e.target.select()}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                applyInput()
                ;(e.target as HTMLInputElement).blur()
              }
            }}
            className="w-12 bg-transparent text-center text-[15px] font-display font-medium text-text-primary outline-none tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <span className="text-[12px] text-text-tertiary">分</span>
        </div>

        {/* 分隔 */}
        <div className="w-px h-5 bg-white/[0.06]" />

        {/* ∞ 自由模式 */}
        <button
          type="button"
          onClick={handleFree}
          className={`relative px-4 h-10 rounded-[18px] text-[13px] font-medium transition-all ${
            isFree
              ? 'text-text-primary bg-accent-blueDim border border-accent-blue/30'
              : 'text-text-tertiary hover:text-text-secondary'
          }`}
        >
          ∞ 自由
        </button>
      </div>

      {/* 快捷建议 */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-text-tertiary mr-1">快捷</span>
        {quickOptions.map((m) => {
          const active = !isFree && targetSec === m * 60
          return (
            <button
              key={m}
              type="button"
              onClick={() => {
                setLastCustomMinutes(m)
                useFocusStore.setState({ targetSec: m * 60 })
              }}
              className={`px-2.5 h-7 rounded-full text-[11.5px] transition-all ${
                active
                  ? 'bg-accent-blueDim text-accent-blue border border-accent-blue/30'
                  : 'bg-white/[0.03] text-text-tertiary border border-white/[0.05] hover:text-text-secondary'
              }`}
            >
              {m}
            </button>
          )
        })}
      </div>

      {/* 样式切换 */}
      <div className="relative" ref={styleMenuRef}>
        <button
          type="button"
          onClick={() => setShowStyleMenu((v) => !v)}
          className="flex items-center gap-2 px-3.5 h-8 rounded-full bg-white/[0.03] border border-white/[0.05] text-[12px] text-text-secondary hover:bg-white/[0.06] transition-colors"
        >
          <span className="text-text-tertiary">样式</span>
          <span className="text-text-primary font-medium">
            {STYLES.find((s) => s.id === prefs.timerStyle)?.name}
          </span>
          <span className="text-text-tertiary text-[10px]">▾</span>
        </button>

        {showStyleMenu && (
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 p-1.5 rounded-2xl bg-ink-card/95 backdrop-blur-xl border border-white/[0.07] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.6)] z-30 flex gap-1">
            {STYLES.map((s) => {
              const active = prefs.timerStyle === s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setTimerStyle(s.id)
                    setShowStyleMenu(false)
                  }}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-[11px] transition-all ${
                    active
                      ? 'bg-accent-blueDim text-accent-blue border border-accent-blue/30'
                      : 'text-text-tertiary hover:bg-white/[0.04] hover:text-text-secondary border border-transparent'
                  }`}
                >
                  <span className="text-[16px] font-display leading-none">{s.icon}</span>
                  <span>{s.name}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

/** 把输入值清理成数字字符串 */
function inputNum(s: string): string {
  return s.replace(/[^\d]/g, '').slice(0, 3)
}

export default memo(TimeSetter)
