import { memo } from 'react'
import type { TimerViewProps } from './types'
import { useThemeColors } from '../../hooks/useThemeColors'

/** 网格样式 —— 60 格点阵（每格代表 1 分钟，假设 60 分钟为满） */
function GridView({ progress, running, paused, centerText, subtitle, onClick }: TimerViewProps) {
  const theme = useThemeColors()
  const clamped = Math.max(0, Math.min(1, progress))
  const reached = clamped >= 0.95
  const accent = reached ? theme.gold : theme.primary

  // 6 行 × 10 列 = 60 格
  const COLS = 10
  const ROWS = 6
  const TOTAL = COLS * ROWS
  const filledCount = Math.round(clamped * TOTAL)

  const cellSize = 22
  const gap = 6
  const gridW = COLS * cellSize + (COLS - 1) * gap

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex flex-col items-center justify-center focus:outline-none select-none"
      style={{ width: 360, height: 360 }}
    >
      {/* 网格 */}
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${COLS}, ${cellSize}px)`,
          gap,
          width: gridW,
        }}
      >
        {Array.from({ length: TOTAL }).map((_, i) => {
          const filled = i < filledCount
          const isCurrent = i === filledCount && running
          return (
            <div
              key={i}
              style={{
                width: cellSize,
                height: cellSize,
                borderRadius: 5,
                background: filled
                  ? accent
                  : isCurrent
                  ? `${accent}66`
                  : 'rgba(255,255,255,0.05)',
                border: filled
                  ? `1px solid ${accent}`
                  : '1px solid rgba(255,255,255,0.06)',
                boxShadow: filled && running ? `0 0 8px ${accent}66` : 'none',
                transition: 'background 0.4s ease, border-color 0.4s ease, box-shadow 0.4s ease',
              }}
            />
          )
        })}
      </div>

      {/* 中央文字（网格下方） */}
      <div className="mt-10 flex flex-col items-center">
        <span
          className="font-display text-[48px] font-light leading-none tabular-nums text-text-primary"
          style={{
            letterSpacing: '-0.02em',
            textShadow: running ? `0 0 30px ${accent}33` : 'none',
            transition: 'text-shadow 0.5s ease',
          }}
        >
          {centerText}
        </span>
        <span
          className="mt-3 text-[12px] tracking-[0.32em] uppercase transition-colors duration-500"
          style={{ color: paused ? theme.gold : running ? theme.primary : '#5f6470' }}
        >
          {subtitle}
        </span>
      </div>
    </button>
  )
}

export default memo(GridView)
