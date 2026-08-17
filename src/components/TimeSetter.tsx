import { useState, useEffect, memo } from 'react'
import { useFocusStore } from '../store/focusStore'
import { useThemeColors } from '../hooks/useThemeColors'

/** 自定义时间设置 + ∞ 自由模式 */
function TimeSetter() {
  const targetSec = useFocusStore((s) => s.targetSec)
  const prefs = useFocusStore((s) => s.prefs)
  const setLastCustomMinutes = useFocusStore((s) => s.setLastCustomMinutes)
  const theme = useThemeColors()

  // 选中态配色（主题感知）
  const activeStyle: React.CSSProperties = {
    background: `rgba(${theme.primaryRgb},0.16)`,
    color: theme.primary,
    borderColor: `rgba(${theme.primaryRgb},0.30)`,
  }

  const isFree = targetSec === 0
  const [inputMin, setInputMin] = useState(String(prefs.lastCustomMinutes))

  // 同步外部 targetSec 变化（比如点了快捷建议）
  useEffect(() => {
    if (targetSec > 0) {
      setInputMin(String(Math.round(targetSec / 60)))
    }
  }, [targetSec])

  const applyInput = () => {
    const n = parseInt(inputNum(inputMin), 10)
    if (Number.isFinite(n) && n >= 1 && n <= 180) {
      setLastCustomMinutes(n)
      useFocusStore.setState({ targetSec: n * 60 })
    } else {
      setInputMin(String(prefs.lastCustomMinutes))
    }
  }

  const handleFree = () => {
    useFocusStore.setState({ targetSec: 0 })
  }

  // 快捷建议
  const quickOptions = [10, 25, 45, 60]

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
            value={inputMin}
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
          className={`relative px-4 h-10 rounded-[18px] text-[13px] font-medium transition-all border ${
            isFree
              ? ''
              : 'text-text-tertiary hover:text-text-secondary border-transparent'
          }`}
          style={isFree ? activeStyle : undefined}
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
              className={`px-2.5 h-7 rounded-full text-[11.5px] transition-all border ${
                active
                  ? ''
                  : 'bg-white/[0.03] text-text-tertiary border-white/[0.05] hover:text-text-secondary'
              }`}
              style={active ? activeStyle : undefined}
            >
              {m}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** 仅保留数字字符 */
function inputNum(s: string): string {
  return s.replace(/[^\d]/g, '')
}

export default memo(TimeSetter)
