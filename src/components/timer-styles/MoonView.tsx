import { memo } from 'react'
import type { TimerViewProps } from './types'
import { useThemeColors } from '../../hooks/useThemeColors'

/**
 * 月相样式 —— 月亮从新月（全暗）渐变到满月（全亮）
 * 使用 SVG path + fillRule="evenodd" 实现真实月相形状
 *
 * 月相几何：
 *  - 亮面 = 右半圆 + 椭圆调整
 *  - p=0  : 新月（无亮面）
 *  - p=0.25: 蛾眉月（右侧月牙）
 *  - p=0.5: 上弦月（右半亮）
 *  - p=0.75: 凸月（除左侧细月牙外全亮）
 *  - p=1  : 满月
 */
function MoonView({ progress, running, paused, centerText, subtitle, onClick }: TimerViewProps) {
  const theme = useThemeColors()
  const clamped = Math.max(0, Math.min(1, progress))
  const reached = clamped >= 0.95
  const accent = reached ? theme.gold : theme.primary

  // 月亮几何参数
  const R = 90
  const cx = 100
  const cy = 100
  const top = `${cx},${cy - R}`
  const bot = `${cx},${cy + R}`

  // 亮面 path 椭圆 rx
  const rx = R * Math.abs(1 - 2 * clamped)
  // sweep flag: p<0.5 椭圆左凸（亮面=月牙），p>=0.5 椭圆右凸（亮面=凸月）
  const sweep = clamped < 0.5 ? 0 : 1

  // 亮面 path：右半圆 + 椭圆回顶
  // 第一个 arc: 从顶到底，大圆右半（sweep=1 顺时针 = 右凸）
  // 第二个 arc: 从底回顶，椭圆（sweep 控制方向）
  // 用 evenodd 让 p<0.5 时两个 arc 形成的重叠部分不填充 → 月牙
  const litPath = `M ${top} A ${R},${R} 0 0,1 ${bot} A ${rx},${R} 0 0,${sweep} ${top} Z`

  // 光晕强度
  const glowOpacity = 0.15 + clamped * 0.5

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex flex-col items-center justify-center focus:outline-none select-none"
      style={{ width: 360, height: 360 }}
    >
      <svg width="280" height="280" viewBox="0 0 200 200" className="absolute">
        <defs>
          {/* 亮面渐变 - 月光感 */}
          <radialGradient id="moonBright" cx="35%" cy="35%" r="75%">
            <stop offset="0%" stopColor="#fffbf0" />
            <stop offset="40%" stopColor="#fff1d4" />
            <stop offset="80%" stopColor="#e8cb9c" />
            <stop offset="100%" stopColor="#c9a26a" />
          </radialGradient>
          {/* 暗面渐变 - 深空感 */}
          <radialGradient id="moonDark" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#1c1f28" />
            <stop offset="100%" stopColor="#0b0d12" />
          </radialGradient>
          {/* 边缘描边渐变 */}
          <radialGradient id="moonEdge" cx="50%" cy="50%" r="50%">
            <stop offset="85%" stopColor="rgba(255,255,255,0)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.15)" />
          </radialGradient>
          {/* 外层光晕 */}
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.6" />
            <stop offset="50%" stopColor={accent} stopOpacity="0.2" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* 外层光晕 - 亮度随进度增加 */}
        <circle
          cx={cx}
          cy={cy}
          r={R + 30}
          fill="url(#moonGlow)"
          opacity={glowOpacity}
          style={{ transition: 'opacity 0.8s ease' }}
        />

        {/* 月亮暗面（底色） */}
        <circle cx={cx} cy={cy} r={R} fill="url(#moonDark)" />

        {/* 月亮亮面（月相 path） */}
        <path
          d={litPath}
          fill="url(#moonBright)"
          fillRule="evenodd"
          style={{
            transition: 'all 0.8s cubic-bezier(0.22,1,0.36,1)',
          }}
        />

        {/* 边缘描边 */}
        <circle
          cx={cx}
          cy={cy}
          r={R}
          fill="url(#moonEdge)"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="0.5"
        />

        {/* 运行时的呼吸光环 - 用 SVG 原生 animate 避免 transform-origin 问题 */}
        {running && (
          <circle
            className="liuxin-moon-breath-hidden"
            cx={cx}
            cy={cy}
            r={R + 8}
            fill="none"
            stroke={accent}
            strokeWidth="1"
          >
            <animate
              attributeName="r"
              values={`${R + 6};${R + 14};${R + 6}`}
              dur="4s"
              repeatCount="indefinite"
              calcMode="spline"
              keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
              keyTimes="0; 0.5; 1"
            />
            <animate
              attributeName="opacity"
              values="0.15;0.5;0.15"
              dur="4s"
              repeatCount="indefinite"
              calcMode="spline"
              keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
              keyTimes="0; 0.5; 1"
            />
            <animate
              attributeName="stroke-width"
              values="0.8;1.6;0.8"
              dur="4s"
              repeatCount="indefinite"
              calcMode="spline"
              keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
              keyTimes="0; 0.5; 1"
            />
          </circle>
        )}
      </svg>

      {/* 中央文字（月亮下方） */}
      <div className="absolute bottom-6 flex flex-col items-center">
        <span
          className="font-display text-[44px] font-light leading-none tabular-nums"
          style={{
            color: '#f2f4f7',
            letterSpacing: '-0.02em',
            textShadow: running
              ? `0 0 30px ${accent}66, 0 0 60px ${accent}33`
              : '0 0 20px rgba(255,255,255,0.08)',
            transition: 'text-shadow 0.5s ease',
          }}
        >
          {centerText}
        </span>
        <span
          className="mt-3 text-[12px] tracking-[0.32em] uppercase transition-colors duration-500"
          style={{ color: paused ? theme.gold : running ? accent : '#5f6470' }}
        >
          {subtitle}
        </span>
      </div>
    </button>
  )
}

export default memo(MoonView)
