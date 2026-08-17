import { useMemo } from 'react'
import { motion } from 'framer-motion'

/** 沉浸式背景：深空 + 星点 + 流动光晕 + 漂浮粒子 */
export default function ImmersiveBackground({ intensity = 1 }: { intensity?: number }) {
  // 生成稳定的星点
  const stars = useMemo(
    () =>
      Array.from({ length: 60 }, () => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 1.8 + 0.4,
        delay: Math.random() * 4,
        duration: Math.random() * 4 + 3,
        opacity: Math.random() * 0.5 + 0.3,
      })),
    []
  )

  // 漂浮粒子
  const particles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 4 + 2,
        delay: Math.random() * 8,
        duration: Math.random() * 10 + 14,
        hue: Math.random() > 0.5 ? '#c4b5fd' : '#fbbf24',
      })),
    []
  )

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-liuxin-deep">
      {/* 深空径向渐变 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, #2a1259 0%, #1a0a3e 35%, #0a0420 70%, #050118 100%)',
        }}
      />

      {/* 流动光晕 - 随强度增强 */}
      <motion.div
        className="absolute"
        style={{
          left: '50%',
          top: '38%',
          width: `${300 + intensity * 60}px`,
          height: `${300 + intensity * 60}px`,
          marginLeft: `-${150 + intensity * 30}px`,
          marginTop: `-${150 + intensity * 30}px`,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(139,92,246,0.35) 0%, rgba(251,191,36,0.15) 40%, transparent 70%)',
          filter: 'blur(40px)',
        }}
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.6, 0.9, 0.6],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* 第二个流动光晕 - 金色 */}
      <motion.div
        className="absolute"
        style={{
          left: '30%',
          top: '60%',
          width: '240px',
          height: '240px',
          marginLeft: '-120px',
          marginTop: '-120px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(251,191,36,0.18) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
        animate={{
          x: [0, 40, -20, 0],
          y: [0, -30, 20, 0],
          opacity: [0.4, 0.7, 0.4],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* 星点 */}
      {stars.map((s, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            opacity: s.opacity,
          }}
          animate={{ opacity: [s.opacity, s.opacity * 0.3, s.opacity] }}
          transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* 漂浮粒子 */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: p.hue,
            boxShadow: `0 0 ${p.size * 3}px ${p.hue}`,
            opacity: 0.5,
          }}
          animate={{
            y: [0, -80, 0],
            x: [0, 30, -20, 0],
            opacity: [0, 0.7, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* 底部薄雾 */}
      <div
        className="absolute bottom-0 left-0 right-0 h-1/3"
        style={{
          background: 'linear-gradient(to top, rgba(10,4,32,0.8) 0%, transparent 100%)',
        }}
      />
    </div>
  )
}
