import { memo } from 'react'
import type { TimerViewProps } from './types'
import { useThemeColors } from '../../hooks/useThemeColors'

/** 数字样式 —— 巨字渐变填充 + 多层柔光 + 流光进度条 */
function DigitView({ progress, running, paused, centerText, subtitle, onClick }: TimerViewProps) {
  const theme = useThemeColors()
  const clamped = Math.max(0, Math.min(1, progress))
  const reached = clamped >= 0.95
  const accent = reached ? theme.gold : theme.primary
  const accentSoft = `${accent}80`

  // 流光位置（0-100%）
  const shimmerX = (Date.now() / 30) % 200 - 50

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex flex-col items-center justify-center focus:outline-none select-none"
      style={{ width: 360, height: 360 }}
    >
      {/* 顶部进度条 + 流光 */}
      <div
        className="absolute top-10 left-1/2 -translate-x-1/2 rounded-full overflow-hidden"
        style={{
          width: 260,
          height: 3,
          background: 'rgba(255,255,255,0.06)',
        }}
      >
        {/* 进度填充 */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: `${clamped * 100}%`,
            background: `linear-gradient(90deg, ${accent}00 0%, ${accent} 100%)`,
            transition: 'width 0.8s cubic-bezier(0.22,1,0.36,1)',
            boxShadow: running ? `0 0 12px ${accentSoft}` : 'none',
          }}
        />
        {/* 流光（运行时） */}
        {running && (
          <div
            style={{
              position: 'absolute',
              left: `${Math.max(0, Math.min(95, shimmerX))}%`,
              top: 0,
              bottom: 0,
              width: 40,
              background: `linear-gradient(90deg, transparent 0%, ${accent}88 50%, transparent 100%)`,
              filter: 'blur(3px)',
            }}
          />
        )}
      </div>

      {/* 中央巨大数字 —— 渐变填充 + 多层柔光 */}
      <div className="relative flex flex-col items-center">
        {/* 后置光晕（运行时） */}
        {running && (
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              background: `radial-gradient(circle, ${accentSoft} 0%, transparent 60%)`,
              filter: 'blur(40px)',
              opacity: 0.7,
            }}
          />
        )}

        <span
          className="relative font-display font-thin leading-none tabular-nums digit-text"
          style={{
            fontSize: 148,
            letterSpacing: '-0.045em',
            // 渐变填充
            backgroundImage: `linear-gradient(180deg, #ffffff 0%, ${accent} 100%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            // 多层柔光
            filter: running
              ? `drop-shadow(0 0 30px ${accentSoft}) drop-shadow(0 0 60px ${accent}33)`
              : `drop-shadow(0 0 20px rgba(255,255,255,0.1))`,
            transition: 'filter 0.5s ease',
          }}
        >
          {centerText}
        </span>
      </div>

      {/* 副标题 —— 绝对定位放在圆心下方，不影响数字居中 */}
      <span
        className="absolute top-1/2 left-1/2 mt-[92px] -translate-x-1/2 text-[13px] tracking-[0.4em] uppercase transition-colors duration-500 whitespace-nowrap"
        style={{
          color: paused ? theme.gold : running ? accent : '#5f6470',
        }}
      >
        {subtitle}
      </span>

      {/* 底部刻度组（5 个圆点 + 进度填充） */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
        {Array.from({ length: 5 }).map((_, i) => {
          const threshold = (i + 1) / 5
          const active = clamped >= threshold - 0.1
          return (
            <div
              key={i}
              style={{
                width: 18,
                height: 2,
                borderRadius: 1,
                background: active ? accent : 'rgba(255,255,255,0.08)',
                transition: 'background 0.4s ease, box-shadow 0.4s ease',
                boxShadow: active && running ? `0 0 6px ${accentSoft}` : 'none',
              }}
            />
          )
        })}
      </div>
    </button>
  )
}

export default memo(DigitView)
