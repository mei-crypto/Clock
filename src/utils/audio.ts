/** 音频管理器 —— 处理移动端 AudioContext 解锁与音效播放 */

let ctx: AudioContext | null = null
let unlocked = false

/** 获取或创建 AudioContext */
function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (ctx) return ctx
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return null
    ctx = new AudioCtor()
    return ctx
  } catch {
    return null
  }
}

/**
 * 解锁音频上下文 —— 必须在用户首次交互（点击/触摸/按键）时调用
 * 移动端 iOS/Android 浏览器策略要求用户手势才能播放音频
 */
export function unlockAudio(): void {
  const c = getCtx()
  if (!c) return
  if (c.state === 'suspended') {
    c.resume().catch(() => {})
  }
  unlocked = true
}

/** 播放指定频率的正弦波"叮"声 —— 0.2 秒指数衰减 */
export function playDing(freq: number = 440, volume: number = 0.25): void {
  if (!unlocked) {
    // 尝试在播放时一并解锁
    unlockAudio()
  }
  const c = getCtx()
  if (!c) return
  // 若仍处于 suspended 状态，先 resume
  if (c.state === 'suspended') {
    c.resume().catch(() => {})
  }
  try {
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, c.currentTime)
    gain.gain.setValueAtTime(volume, c.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2)
    osc.connect(gain).connect(c.destination)
    osc.start()
    osc.stop(c.currentTime + 0.2)
  } catch {
    // 静默降级
  }
}

/** 全局监听首次用户交互以解锁音频 */
if (typeof window !== 'undefined') {
  const unlockOnce = () => {
    unlockAudio()
    window.removeEventListener('pointerdown', unlockOnce)
    window.removeEventListener('keydown', unlockOnce)
    window.removeEventListener('touchstart', unlockOnce)
  }
  window.addEventListener('pointerdown', unlockOnce, { once: true })
  window.addEventListener('keydown', unlockOnce, { once: true })
  window.addEventListener('touchstart', unlockOnce, { once: true, passive: true })
}
