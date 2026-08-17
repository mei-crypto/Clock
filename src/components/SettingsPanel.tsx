import { motion } from 'framer-motion'
import { useFocusStore } from '../store/focusStore'
import { THEMES, getTheme } from '../data/themes'
import { playDing, unlockAudio } from '../utils/audio'
import type { ColorTheme, TimerStyle } from '../types'

/** 计时器样式选项（与 TimeSetter 保持一致） */
const TIMER_STYLES: { id: TimerStyle; name: string; icon: string }[] = [
  { id: 'ring', name: '圆环', icon: '○' },
  { id: 'digit', name: '数字', icon: '⊥' },
  { id: 'moon', name: '月相', icon: '☾' },
  { id: 'grid', name: '网格', icon: '▦' },
]

/** iOS 风格开关 */
function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      className="relative w-[46px] h-[28px] rounded-full transition-colors duration-300 active:scale-95"
      style={{ background: on ? 'var(--lx-primary)' : 'rgba(255,255,255,0.10)' }}
    >
      <motion.span
        className="absolute top-[2px] left-[2px] w-[24px] h-[24px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.3)]"
        animate={{ x: on ? 18 : 0 }}
        transition={{ type: 'spring', stiffness: 600, damping: 34 }}
      />
    </button>
  )
}

/** 设置分组小标题 */
function GroupLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2 pb-2 text-[11px] tracking-[0.22em] uppercase text-text-quaternary">
      {children}
    </p>
  )
}

/** 设置行容器 */
function Row({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-4 py-3.5 flex items-center justify-between gap-4 border-b border-white/[0.04] last:border-b-0">
      {children}
    </div>
  )
}

export default function SettingsPanel({ onClose }: { onClose: () => void }) {
  const prefs = useFocusStore((s) => s.prefs)
  const setColorTheme = useFocusStore((s) => s.setColorTheme)
  const setSoundEnabled = useFocusStore((s) => s.setSoundEnabled)
  const setReducedMotion = useFocusStore((s) => s.setReducedMotion)
  const setTimerStyle = useFocusStore((s) => s.setTimerStyle)

  /** 试听当前主题的"叮"声 —— 主动解锁音频上下文，确保移动端可播 */
  const handlePreview = () => {
    unlockAudio()
    const cfg = getTheme(prefs.colorTheme)
    requestAnimationFrame(() => playDing(cfg.dingFreq, 0.3))
  }

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* 背景遮罩 */}
      <div className="absolute inset-0 bg-ink-deep/70 backdrop-blur-md" onClick={onClose} />

      <motion.div
        className="relative w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden rounded-t-[32px] sm:rounded-[28px] bg-ink-bg border border-white/[0.06] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]"
        initial={{ y: 80, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 80, opacity: 0, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* 顶部把手 */}
        <div className="pt-3 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-white/12" />
        </div>

        {/* 头部 */}
        <div className="px-6 pt-4 pb-3 flex items-center justify-between">
          <h2 className="font-display text-[18px] font-medium text-text-primary tracking-wide">
            设置
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.06] flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors active:scale-95"
            aria-label="关闭"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2 2 L10 10 M10 2 L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* 滚动区 */}
        <div className="overflow-y-auto px-4 pb-2">
          {/* —— 配色主题 —— */}
          <div className="pt-2 pb-1">
            <GroupLabel>配色主题</GroupLabel>
            <div className="grid grid-cols-5 gap-2.5 px-1 pb-1">
              {THEMES.map((t) => {
                const active = prefs.colorTheme === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setColorTheme(t.id as ColorTheme)}
                    className="group flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
                    title={t.description}
                  >
                    <div
                      className="relative w-full aspect-square rounded-full transition-all duration-300"
                      style={{
                        background: t.swatch,
                        boxShadow: active
                          ? `0 0 0 2px var(--lx-primary), 0 0 0 4px rgba(255,255,255,0.04), 0 6px 16px -4px rgba(${t.primaryRgb},0.5)`
                          : '0 0 0 1px rgba(255,255,255,0.06)',
                      }}
                    >
                      {active && (
                        <motion.div
                          className="absolute inset-0 flex items-center justify-center text-white"
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                        >
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path
                              d="M3 7 L6 10 L11 4"
                              stroke="white"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </motion.div>
                      )}
                    </div>
                    <span
                      className={`text-[10.5px] tracking-wide transition-colors ${
                        active ? 'text-text-primary font-medium' : 'text-text-tertiary'
                      }`}
                    >
                      {t.name}
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="px-3 pt-1 text-[11.5px] text-text-quaternary leading-relaxed">
              {getTheme(prefs.colorTheme).description} · 完成音 {getTheme(prefs.colorTheme).dingFreq} Hz
            </p>
          </div>

          {/* —— 计时器样式 —— */}
          <div className="pt-5 pb-1">
            <GroupLabel>计时器样式</GroupLabel>
            <div className="grid grid-cols-4 gap-2 px-1">
              {TIMER_STYLES.map((s) => {
                const active = prefs.timerStyle === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setTimerStyle(s.id)}
                    className="flex flex-col items-center gap-1.5 py-3 rounded-2xl border transition-all duration-200 active:scale-[0.97]"
                    style={{
                      background: active ? `rgba(var(--lx-primary-rgb),0.10)` : 'rgba(255,255,255,0.02)',
                      borderColor: active ? `rgba(var(--lx-primary-rgb),0.35)` : 'rgba(255,255,255,0.05)',
                    }}
                  >
                    <span
                      className="text-[18px] leading-none"
                      style={{ color: active ? 'var(--lx-primary)' : 'rgba(255,255,255,0.5)' }}
                    >
                      {s.icon}
                    </span>
                    <span
                      className={`text-[11px] tracking-wide ${
                        active ? 'text-text-primary font-medium' : 'text-text-tertiary'
                      }`}
                    >
                      {s.name}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* —— 偏好开关 —— */}
          <div className="pt-5 pb-1">
            <GroupLabel>偏好</GroupLabel>
            <div className="rounded-2xl bg-white/[0.02] border border-white/[0.05] overflow-hidden">
              {/* 完成音效 */}
              <Row>
                <div className="min-w-0">
                  <p className="text-[14px] text-text-primary font-medium">完成音效</p>
                  <p className="text-[11.5px] text-text-tertiary mt-0.5">
                    会话结束时播放柔和的「叮」声
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handlePreview}
                    className="px-3 h-8 rounded-full text-[11.5px] tracking-wide border border-white/[0.08] bg-white/[0.03] text-text-secondary hover:text-text-primary hover:bg-white/[0.06] transition-colors active:scale-95"
                  >
                    试听
                  </button>
                  <Toggle on={prefs.soundEnabled} onClick={() => setSoundEnabled(!prefs.soundEnabled)} />
                </div>
              </Row>

              {/* 减少动画 */}
              <Row>
                <div className="min-w-0">
                  <p className="text-[14px] text-text-primary font-medium">减少动画</p>
                  <p className="text-[11.5px] text-text-tertiary mt-0.5">
                    弱化背景流动与呼吸 · 提升低端设备流畅度
                  </p>
                </div>
                <Toggle on={prefs.reducedMotion} onClick={() => setReducedMotion(!prefs.reducedMotion)} />
              </Row>
            </div>
          </div>

          {/* —— 关于 —— */}
          <div className="pt-5 pb-6">
            <GroupLabel>关于</GroupLabel>
            <div className="rounded-2xl bg-white/[0.02] border border-white/[0.05] px-4 py-4 flex flex-col items-center gap-1.5">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-[16px] font-medium text-text-primary tracking-wide">
                  流心
                </span>
                <span className="text-[10px] text-text-quaternary tracking-[0.3em] uppercase">
                  Liuxin
                </span>
              </div>
              <p className="text-[11.5px] text-text-tertiary tracking-wide">
                沉浸式专注 · 鸿蒙与苹果极简风
              </p>
              <div className="h-px w-12 bg-white/[0.06] my-2" />
              <p className="text-[10.5px] text-text-quaternary tracking-[0.28em]">
                Crafted by <span className="text-text-tertiary">ZhangFan</span>
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
