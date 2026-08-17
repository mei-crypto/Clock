import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFocusStore } from '../store/focusStore'
import LiquidHeart from './LiquidHeart'

/** 格式化时间 mm:ss 或 h:mm:ss */
function formatTime(sec: number): string {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** 预设时长（分钟），0 = 正计时 */
const PRESETS = [
  { label: '5', min: 5, hint: '微光' },
  { label: '15', min: 15, hint: '聚流' },
  { label: '25', min: 25, hint: '入定' },
  { label: '50', min: 50, hint: '忘我' },
  { label: '∞', min: 0, hint: '无极' },
]

export default function FocusTimer() {
  const status = useFocusStore((s) => s.status)
  const elapsedSec = useFocusStore((s) => s.elapsedSec)
  const targetSec = useFocusStore((s) => s.targetSec)
  const startSession = useFocusStore((s) => s.startSession)
  const tick = useFocusStore((s) => s.tick)
  const pause = useFocusStore((s) => s.pause)
  const resume = useFocusStore((s) => s.resume)
  const finish = useFocusStore((s) => s.finish)
  const interrupt = useFocusStore((s) => s.interrupt)
  const reset = useFocusStore((s) => s.reset)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // 计时循环
  useEffect(() => {
    if (status === 'running') {
      timerRef.current = setInterval(() => {
        tick()
      }, 1000)
      return () => {
        if (timerRef.current) clearInterval(timerRef.current)
      }
    }
  }, [status, tick])

  // 显示文本：倒计时显示剩余，正计时显示已过
  const displayText =
    targetSec > 0
      ? formatTime(Math.max(0, targetSec - elapsedSec))
      : formatTime(elapsedSec)

  // 进度：倒计时 = 已过/目标，正计时 = 按每 25 分钟循环
  const progress =
    targetSec > 0
      ? Math.min(1, elapsedSec / targetSec)
      : ((elapsedSec % (25 * 60)) / (25 * 60))

  const subtitle =
    status === 'idle'
      ? '轻触开始'
      : status === 'running'
      ? '专注中'
      : status === 'paused'
      ? '暂停'
      : status === 'completed'
      ? '圆满'
      : ''

  const handleHeartClick = () => {
    if (status === 'idle') {
      startSession(targetSec)
    } else if (status === 'running') {
      pause()
    } else if (status === 'paused') {
      resume()
    }
  }

  const handlePreset = (min: number) => {
    if (status !== 'idle') return
    // 通过 reset 后设置 targetSec
    reset()
    useFocusStore.setState({ targetSec: min * 60 })
  }

  return (
    <div className="flex flex-col items-center justify-between h-full py-8 px-6">
      {/* 顶部：当前预设提示 */}
      <div className="flex-1 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {status === 'idle' && (
            <motion.div
              key="presets"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-3"
            >
              <p className="text-xs tracking-[0.4em] text-liuxin-glow/60 uppercase">选择时长</p>
              <div className="flex items-center gap-3">
                {PRESETS.map((p) => {
                  const active = targetSec === p.min * 60
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => handlePreset(p.min)}
                      className={`relative flex flex-col items-center justify-center rounded-2xl transition-all ${
                        active
                          ? 'w-14 h-14 bg-liuxin-violet/30 border border-liuxin-glow/60 shadow-[0_0_20px_rgba(196,181,253,0.4)]'
                          : 'w-12 h-12 bg-white/5 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <span className={`font-display text-lg ${active ? 'text-gradient-gold' : 'text-liuxin-glow/70'}`}>
                        {p.label}
                      </span>
                      {active && (
                        <span className="absolute -bottom-5 text-[10px] text-liuxin-glow/60 tracking-wider">
                          {p.hint}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}
          {status !== 'idle' && (
            <motion.div
              key="timer"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <LiquidHeart
                progress={progress}
                running={status === 'running'}
                centerText={displayText}
                subtitle={subtitle}
                onClick={handleHeartClick}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* idle 状态下也显示心形 */}
        {status === 'idle' && (
          <div className="absolute opacity-0 pointer-events-none">
            <LiquidHeart progress={0} running={false} centerText="00:00" subtitle="" />
          </div>
        )}
      </div>

      {/* 底部：操作区 */}
      <div className="w-full max-w-sm flex flex-col items-center gap-4 safe-bottom">
        {status === 'idle' && (
          <motion.button
            type="button"
            onClick={() => startSession(targetSec)}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-liuxin-violet/40 to-liuxin-gold/30 border border-liuxin-glow/40 text-liuxin-glow font-display text-lg tracking-[0.3em] hover:from-liuxin-violet/60 hover:to-liuxin-gold/50 transition-all shadow-[0_0_30px_rgba(139,92,246,0.3)]"
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            开 始 专 注
          </motion.button>
        )}

        {status !== 'idle' && (
          <motion.div
            className="flex items-center gap-3 w-full"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {status === 'running' && (
              <button
                type="button"
                onClick={pause}
                className="flex-1 py-3 rounded-2xl glass text-liuxin-glow/80 text-sm tracking-wider hover:bg-white/10 transition-all"
              >
                暂停
              </button>
            )}
            {status === 'paused' && (
              <button
                type="button"
                onClick={resume}
                className="flex-1 py-3 rounded-2xl bg-liuxin-violet/30 border border-liuxin-glow/40 text-liuxin-glow text-sm tracking-wider hover:bg-liuxin-violet/50 transition-all"
              >
                继续
              </button>
            )}
            <button
              type="button"
              onClick={() => finish()}
              className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-liuxin-gold/30 to-liuxin-violet/30 border border-liuxin-glow/40 text-gradient-gold font-medium text-sm tracking-wider hover:from-liuxin-gold/50 hover:to-liuxin-violet/50 transition-all"
            >
              完成
            </button>
            <button
              type="button"
              onClick={() => interrupt('user')}
              className="flex-1 py-3 rounded-2xl glass text-liuxin-glow/50 text-sm tracking-wider hover:bg-white/10 transition-all"
            >
              放弃
            </button>
          </motion.div>
        )}

        {/* 已专注时长统计（运行时） */}
        {status !== 'idle' && (
          <div className="text-xs text-liuxin-glow/40 tracking-wider">
            已专注 {formatTime(elapsedSec)}
            {targetSec > 0 && ` · 目标 ${formatTime(targetSec)}`}
          </div>
        )}
      </div>
    </div>
  )
}
