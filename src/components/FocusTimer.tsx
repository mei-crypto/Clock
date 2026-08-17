import { useEffect, useRef, memo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useFocusStore } from '../store/focusStore'
import TimeSetter from './TimeSetter'
import RingView from './timer-styles/RingView'
import DigitView from './timer-styles/DigitView'
import MoonView from './timer-styles/MoonView'
import GridView from './timer-styles/GridView'
import type { TimerViewProps } from './timer-styles/types'
import { formatTime } from './timer-styles/types'

/** 选择当前样式对应的视图组件 */
function TimerView(props: TimerViewProps) {
  const style = useFocusStore((s) => s.prefs.timerStyle)
  switch (style) {
    case 'digit':
      return <DigitView {...props} />
    case 'moon':
      return <MoonView {...props} />
    case 'grid':
      return <GridView {...props} />
    case 'ring':
    default:
      return <RingView {...props} />
  }
}

function FocusTimerBase() {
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

  useEffect(() => {
    if (status === 'running') {
      timerRef.current = setInterval(() => tick(), 1000)
      return () => {
        if (timerRef.current) clearInterval(timerRef.current)
      }
    }
  }, [status, tick])

  const remaining = Math.max(0, targetSec - elapsedSec)
  const displayText = targetSec > 0 ? formatTime(remaining) : formatTime(elapsedSec)
  const progress =
    targetSec > 0
      ? Math.min(1, elapsedSec / targetSec)
      : (elapsedSec % (25 * 60)) / (25 * 60)

  const subtitle =
    status === 'idle'
      ? '轻触开始'
      : status === 'running'
      ? targetSec > 0
        ? '专注中'
        : '计时中'
      : status === 'paused'
      ? '已暂停'
      : status === 'completed'
      ? '已完成'
      : ''

  const handleTimerClick = () => {
    if (status === 'running') pause()
    else if (status === 'paused') resume()
    else if (status === 'idle') startSession(targetSec)
  }

  const handleReset = () => {
    if (status !== 'idle') return
    reset()
    useFocusStore.setState({ targetSec: 25 * 60 })
  }

  // 统一的 TimerView props
  const viewProps: TimerViewProps = {
    progress,
    running: status === 'running',
    paused: status === 'paused',
    centerText: displayText,
    subtitle,
    onClick: handleTimerClick,
  }

  return (
    <div className="flex flex-col items-center h-full px-6 pt-2 pb-8 safe-bottom">
      {/* 中部：计时器 */}
      <div className="flex-1 flex flex-col items-center justify-center w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key="timer-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center w-full max-w-md"
          >
            <TimerView {...viewProps} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 底部：设置区 / 操作区 */}
      <div className="w-full max-w-md flex flex-col items-center gap-5">
        <AnimatePresence mode="wait">
          {status === 'idle' ? (
            <motion.div
              key="idle-controls"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full flex flex-col items-center gap-5"
            >
              <TimeSetter />

              {/* 开始按钮 — 正圆形 + 涟漪扩散反馈 */}
              <div className="flex flex-col items-center gap-2">
                <motion.button
                  type="button"
                  onClick={() => startSession(targetSec)}
                  className="relative w-[72px] h-[72px] rounded-full bg-accent-blue text-white overflow-hidden shadow-[0_12px_36px_-12px_rgba(10,132,255,0.7)] active:scale-95 transition-transform"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="开始专注"
                >
                  {/* 内部播放图标 */}
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 22 22"
                    fill="none"
                    className="relative z-10 mx-auto"
                  >
                    <path
                      d="M6 4 L18 11 L6 18 Z"
                      fill="white"
                    />
                  </svg>
                  {/* 点击涟漪层 */}
                  <span className="liuxin-ripple absolute inset-0 rounded-full pointer-events-none" />
                </motion.button>
                <span className="text-[12px] text-text-tertiary tracking-[0.3em]">
                  开始专注
                </span>
              </div>

              {/* 重置 */}
              <button
                type="button"
                onClick={handleReset}
                className="text-[11.5px] text-text-tertiary hover:text-text-secondary transition-colors"
              >
                重置
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="running-controls"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <div className="flex items-center gap-3 p-2 rounded-[24px] bg-white/[0.04] border border-white/[0.06] backdrop-blur-xl shadow-ring">
                {status === 'running' && (
                  <button
                    type="button"
                    onClick={pause}
                    className="flex-1 h-12 rounded-[18px] bg-white/[0.06] hover:bg-white/[0.10] text-text-secondary text-[14px] font-medium transition-colors active:scale-[0.98]"
                  >
                    暂停
                  </button>
                )}
                {status === 'paused' && (
                  <button
                    type="button"
                    onClick={resume}
                    className="flex-1 h-12 rounded-[18px] bg-accent-blueDim border border-accent-blue/30 text-accent-blue text-[14px] font-medium transition-colors active:scale-[0.98]"
                  >
                    继续
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => finish()}
                  className="flex-1 h-12 rounded-[18px] bg-accent-goldDim border border-accent-gold/30 text-accent-gold text-[14px] font-medium transition-colors active:scale-[0.98]"
                >
                  完成
                </button>
                <button
                  type="button"
                  onClick={() => interrupt('user')}
                  className="flex-1 h-12 rounded-[18px] text-text-tertiary hover:text-text-secondary hover:bg-white/[0.04] text-[14px] font-medium transition-colors active:scale-[0.98]"
                >
                  放弃
                </button>
              </div>

              <div className="mt-4 flex items-center justify-center gap-5 text-[12px] text-text-tertiary">
                <span>
                  已专注 <span className="text-text-secondary tabular-nums">{formatTime(elapsedSec)}</span>
                </span>
                {targetSec > 0 && (
                  <>
                    <span className="w-px h-3 bg-white/[0.08]" />
                    <span>
                      剩余 <span className="text-text-secondary tabular-nums">{formatTime(remaining)}</span>
                    </span>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

const FocusTimer = memo(FocusTimerBase)
export default FocusTimer
