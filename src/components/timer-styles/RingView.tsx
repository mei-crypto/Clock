import { memo } from 'react'
import type { TimerViewProps } from './types'
import { useThemeColors } from '../../hooks/useThemeColors'

/** 圆环样式 —— Apple Watch 风（默认）+ 丝滑呼吸光环 */
function RingView({ progress, running, paused, centerText, subtitle, onClick }: TimerViewProps) {
  const theme = useThemeColors()
  const clamped = Math.max(0, Math.min(1, progress))
  const innerR = 148
  const outerR = 164
  const breathR = 176
  const circumference = 2 * Math.PI * innerR
  const reached = clamped >= 0.95
  const stroke = reached ? theme.gold : theme.primary

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex items-center justify-center focus:outline-none select-none"
      style={{ width: 360, height: 360 }}
    >
      <svg width="340" height="340" viewBox="0 0 340 340" className="absolute pointer-events-none">
        <defs>
          <linearGradient id="ringProgress" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.primary} />
            <stop offset="100%" stopColor={theme.primaryLight} />
          </linearGradient>
          <linearGradient id="ringProgressGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={theme.gold} />
            <stop offset="100%" stopColor="#e8cb9c" />
          </linearGradient>
        </defs>

        {/* 外层呼吸光环 - 用 SVG 原生 animate 避免 transform-origin 问题 */}
        {running && (
          <circle className="liuxin-mobile-breath-hidden" cx="170" cy="170" r={breathR} fill="none" stroke={stroke} strokeWidth="1">
            <animate
              attributeName="r"
              values={`${breathR - 4};${breathR + 8};${breathR - 4}`}
              dur="4s"
              repeatCount="indefinite"
              calcMode="spline"
              keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
              keyTimes="0; 0.5; 1"
            />
            <animate
              attributeName="opacity"
              values="0.15;0.55;0.15"
              dur="4s"
              repeatCount="indefinite"
              calcMode="spline"
              keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
              keyTimes="0; 0.5; 1"
            />
            <animate
              attributeName="stroke-width"
              values="0.8;1.8;0.8"
              dur="4s"
              repeatCount="indefinite"
              calcMode="spline"
              keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
              keyTimes="0; 0.5; 1"
            />
          </circle>
        )}

        <circle cx="170" cy="170" r={outerR} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <circle cx="170" cy="170" r={innerR} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        <circle
          cx="170"
          cy="170"
          r={innerR}
          fill="none"
          stroke={reached ? 'url(#ringProgressGold)' : 'url(#ringProgress)'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          transform="rotate(-90 170 170)"
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)' }}
        />
        {clamped > 0.005 && clamped < 0.999 && (
          <g
            style={{
              transformOrigin: '170px 170px',
              transform: `rotate(${clamped * 360 - 90}deg)`,
              transition: 'transform 0.8s cubic-bezier(0.22,1,0.36,1)',
            }}
          >
            <circle cx={170 + innerR} cy={170} r="4.5" fill={stroke} />
            <circle cx={170 + innerR} cy={170} r="9" fill={stroke} opacity="0.18" />
          </g>
        )}
      </svg>

      {/* 中央数字 —— 绝对定位严格居中（对齐 SVG 圆心），不受 subtitle 高度影响 */}
      <span
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-[64px] font-light leading-none tabular-nums tracking-tight text-text-primary ${
          running ? 'liuxin-ring-text-breath' : ''
        }`}
        style={{
          letterSpacing: '-0.02em',
          color: stroke,
          transition: 'color 0.5s ease',
        }}
      >
        {centerText}
      </span>

      {/* 副标题 —— 绝对定位放在圆心下方固定位置 */}
      <span
        className="absolute top-1/2 left-1/2 mt-[48px] -translate-x-1/2 text-[13px] tracking-[0.32em] uppercase transition-colors duration-500 whitespace-nowrap"
        style={{
          color: paused ? theme.gold : running ? theme.primary : '#5f6470',
        }}
      >
        {subtitle}
      </span>
    </button>
  )
}

export default memo(RingView)
