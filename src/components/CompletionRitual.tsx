import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFocusStore } from '../store/focusStore'
import type { FocusSession } from '../types'

/** 440Hz 正弦波"叮"声 — 0.2 秒指数衰减 */
function playDing() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(440, ctx.currentTime)

    // 0.2s 指数衰减，从 0.25 到 0.001
    gain.gain.setValueAtTime(0.25, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2)

    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.2)

    // 关闭上下文释放资源
    osc.onended = () => ctx.close()
  } catch {
    // AudioContext 不可用或被浏览器拦截，静默降级
  }
}

/** 格式化为 X 分钟 Y 秒 */
function formatMinutes(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  if (m === 0) return `${s} 秒`
  if (s === 0) return `${m} 分钟`
  return `${m} 分 ${s} 秒`
}

/** 完成仪式 —— 发光对勾 + 叮声 + 底部统计 */
export default function CompletionRitual() {
  const lastSession = useFocusStore((s) => s.lastSession)
  const [show, setShow] = useState(false)
  const [session, setSession] = useState<FocusSession | null>(null)
  const lastSessionIdRef = useRef<string | null>(null)

  useEffect(() => {
    // 只在「新完成」的会话出现时触发
    if (
      lastSession &&
      lastSession.status === 'completed' &&
      lastSession.id !== lastSessionIdRef.current
    ) {
      lastSessionIdRef.current = lastSession.id
      setSession(lastSession)
      setShow(true)
      // 延迟一帧再播放声音，避免与渲染争抢主线程
      requestAnimationFrame(() => playDing())
    }
  }, [lastSession])

  // 3.5s 后自动关闭
  useEffect(() => {
    if (!show) return
    const t = setTimeout(() => setShow(false), 3500)
    return () => clearTimeout(t)
  }, [show])

  // 点击或按键提前关闭
  useEffect(() => {
    if (!show) return
    const close = () => setShow(false)
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [show])

  return (
    <AnimatePresence>
      {show && session && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center cursor-pointer pointer-events-auto"
          onClick={() => setShow(false)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* 全屏极淡光晕 */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(10,132,255,0.08) 0%, transparent 55%)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.6] }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
          />

          {/* 涟漪扩散环 */}
          <motion.div
            className="absolute rounded-full border border-accent-blue/30 pointer-events-none"
            style={{ width: 120, height: 120 }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [0.4, 2.4], opacity: [0.6, 0] }}
            transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.div
            className="absolute rounded-full border border-accent-blue/20 pointer-events-none"
            style={{ width: 120, height: 120 }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: [0.4, 3.2], opacity: [0.4, 0] }}
            transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          />

          {/* 中央发光对勾 */}
          <motion.div
            className="relative"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: 'spring',
              stiffness: 180,
              damping: 18,
              delay: 0.1,
            }}
          >
            <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
              <defs>
                <linearGradient id="checkGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#5cb0ff" />
                  <stop offset="100%" stopColor="#0a84ff" />
                </linearGradient>
                <filter id="checkGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* 对勾 path — 描边动画 */}
              <motion.path
                d="M 30 62 L 52 84 L 90 40"
                stroke="url(#checkGrad)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                filter="url(#checkGlow)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.85 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              />
            </svg>
          </motion.div>

          {/* 底部统计文字 */}
          <motion.div
            className="absolute bottom-[22%] flex flex-col items-center gap-2 text-center"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.6 }}
          >
            <p className="text-[14px] text-text-secondary tracking-wide">
              这一轮，你保持了
            </p>
            <p className="font-display text-[26px] font-light text-text-primary tracking-[0.02em] tabular-nums">
              {formatMinutes(session.durationSec)}
            </p>
            <p className="text-[13px] text-text-tertiary tracking-[0.2em] mt-1">
              的绝对专注
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
