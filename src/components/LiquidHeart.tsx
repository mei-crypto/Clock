import { motion } from 'framer-motion'

interface LiquidHeartProps {
  /** 0-1 进度 */
  progress: number
  /** 是否正在运行 */
  running: boolean
  /** 中央显示文字 */
  centerText: string
  /** 副标题 */
  subtitle?: string
  /** 点击回调 */
  onClick?: () => void
}

/** 流心核心：液态心形 + 呼吸进度环 */
export default function LiquidHeart({ progress, running, centerText, subtitle, onClick }: LiquidHeartProps) {
  const clamped = Math.max(0, Math.min(1, progress))
  const circumference = 2 * Math.PI * 140

  return (
    <div className="relative flex items-center justify-center" style={{ width: 340, height: 340 }}>
      {/* 外层光晕 - 随进度增强 */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 320,
          height: 320,
          background: `radial-gradient(circle, rgba(196,181,253,${0.15 + clamped * 0.25}) 0%, rgba(251,191,36,${clamped * 0.15}) 50%, transparent 70%)`,
          filter: 'blur(30px)',
        }}
        animate={{
          scale: running ? [1, 1.08, 1] : 1,
          opacity: running ? [0.7, 1, 0.7] : 0.5,
        }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* 进度环背景 */}
      <svg className="absolute" width="320" height="320" viewBox="0 0 320 320">
        <defs>
          <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="50%" stopColor="#c4b5fd" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* 底环 */}
        <circle cx="160" cy="160" r="140" fill="none" stroke="rgba(196,181,253,0.12)" strokeWidth="2" />
        {/* 进度环 */}
        <motion.circle
          cx="160"
          cy="160"
          r="140"
          fill="none"
          stroke="url(#progressGrad)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          transform="rotate(-90 160 160)"
          filter="url(#glow)"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
        {/* 刻度点 - 12 个 */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 - 90) * (Math.PI / 180)
          const x = 160 + Math.cos(angle) * 124
          const y = 160 + Math.sin(angle) * 124
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i % 3 === 0 ? 2.5 : 1.5}
              fill={i / 12 <= clamped ? '#fbbf24' : 'rgba(196,181,253,0.3)'}
            />
          )
        })}
      </svg>

      {/* 中央液态心形 */}
      <motion.button
        type="button"
        onClick={onClick}
        className="relative flex flex-col items-center justify-center rounded-full focus:outline-none"
        style={{ width: 220, height: 220 }}
        animate={{
          scale: running ? [1, 1.04, 1] : 1,
        }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        whileTap={{ scale: 0.96 }}
      >
        {/* 心形 SVG */}
        <svg width="120" height="120" viewBox="0 0 120 120" className="absolute">
          <defs>
            <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="50%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
            <radialGradient id="heartInner" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="rgba(253,230,138,0.8)" />
              <stop offset="40%" stopColor="rgba(196,181,253,0.3)" />
              <stop offset="100%" stopColor="rgba(139,92,246,0.1)" />
            </radialGradient>
            <filter id="heartGlow">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>
          {/* 外发光 */}
          <path
            d="M60 102s-38-22-38-50c0-14 11-24 24-24 8 0 14 4 14 4s6-4 14-4c13 0 24 10 24 24 0 28-38 50-38 50z"
            fill="url(#heartGrad)"
            opacity="0.4"
            filter="url(#heartGlow)"
          />
          {/* 主心形 */}
          <path
            d="M60 102s-38-22-38-50c0-14 11-24 24-24 8 0 14 4 14 4s6-4 14-4c13 0 24 10 24 24 0 28-38 50-38 50z"
            fill="url(#heartGrad)"
          />
          {/* 内层高光 */}
          <path
            d="M60 102s-38-22-38-50c0-14 11-24 24-24 8 0 14 4 14 4s6-4 14-4c13 0 24 10 24 24 0 28-38 50-38 50z"
            fill="url(#heartInner)"
          />
        </svg>

        {/* 中央文字 */}
        <div className="relative z-10 mt-12 flex flex-col items-center">
          <span className="font-display text-4xl font-semibold text-gradient-gold tabular-nums tracking-wider">
            {centerText}
          </span>
          {subtitle && (
            <span className="mt-2 text-xs tracking-[0.3em] text-liuxin-glow/70 uppercase">{subtitle}</span>
          )}
        </div>
      </motion.button>
    </div>
  )
}
