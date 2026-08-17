/** 沉浸式背景
 *  - 桌面端：多层玻璃流态光晕，主光晕随进度扩张锐化
 *  - 移动端：纯静态径向渐变
 *  - 时间感知色温：早晨暖橙 / 夜晚冰蓝 / 白天跟随主题色
 */
import { useThemeColors } from '../hooks/useThemeColors'
import type { ThemeConfig } from '../data/themes'

/** 根据当前小时返回色温配置；白天（day）使用主题色 */
function getTimeOfDay(theme: ThemeConfig): {
  primary: string
  primarySoft: string
  secondary: string
  label: 'dawn' | 'day' | 'dusk' | 'night'
} {
  const h = new Date().getHours()
  // 早晨 6-11：暖橙（低饱和）
  if (h >= 6 && h < 11) {
    return {
      primary: 'rgba(255, 140, 66, 0.18)',
      primarySoft: 'rgba(255, 140, 66, 0.06)',
      secondary: 'rgba(255, 178, 102, 0.12)',
      label: 'dawn',
    }
  }
  // 中午 11-17：跟随主题色
  if (h >= 11 && h < 17) {
    return {
      primary: `rgba(${theme.primaryRgb}, 0.18)`,
      primarySoft: `rgba(${theme.primaryRgb}, 0.06)`,
      secondary: `rgba(${theme.secondaryRgb}, 0.12)`,
      label: 'day',
    }
  }
  // 傍晚 17-20：暖橙偏粉（低饱和莫兰迪）
  if (h >= 17 && h < 20) {
    return {
      primary: 'rgba(212, 140, 122, 0.16)',
      primarySoft: 'rgba(212, 140, 122, 0.05)',
      secondary: 'rgba(232, 168, 142, 0.10)',
      label: 'dusk',
    }
  }
  // 夜晚 20-6：冰蓝
  return {
    primary: 'rgba(78, 168, 222, 0.18)',
    primarySoft: 'rgba(78, 168, 222, 0.06)',
    secondary: 'rgba(120, 196, 240, 0.12)',
    label: 'night',
  }
}

interface Props {
  running?: boolean
  /** 0-1 进度，用于光晕扩张锐化隐喻 */
  progress?: number
}

export default function ImmersiveBackground({ running = false, progress = 0 }: Props) {
  const theme = useThemeColors()
  const tone = getTimeOfDay(theme)

  // 进度隐喻：主光晕从最小最模糊扩张到最大最清晰
  // p=0: scale 0.85, blur 40, opacity 0.7
  // p=1: scale 1.15, blur 18, opacity 1.0
  const p = Math.min(1, Math.max(0, progress))
  const mainScale = 0.85 + p * 0.3
  const mainBlur = 40 - p * 22
  const mainOpacity = 0.7 + p * 0.3

  // 进度 95% 以上叠加金色微光
  const showGold = running && p >= 0.95

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-ink-deep" aria-hidden>
      {/* 基础深空渐变 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, #161923 0%, #0e1017 45%, #08090d 100%)',
        }}
      />

      {/* —— 桌面端：多层玻璃流态光晕 —— */}
      <div className="liuxin-desktop-only">
        {/* 主光晕：中央，跟随进度扩张锐化 + 慢呼吸漂移 */}
        <div
          className={`absolute rounded-full liuxin-fluid-main ${running ? 'is-running' : ''}`}
          style={{
            left: '50%',
            top: '45%',
            width: 720,
            height: 720,
            marginLeft: -360,
            marginTop: -360,
            background: `radial-gradient(circle, ${tone.primary} 0%, ${tone.primarySoft} 35%, transparent 70%)`,
            filter: `blur(${mainBlur}px)`,
            mixBlendMode: 'screen',
            opacity: mainOpacity,
            transform: `scale(${mainScale})`,
            transformOrigin: 'center center',
            willChange: 'transform, opacity, filter',
            transition:
              'transform 1.2s cubic-bezier(0.22,1,0.36,1), filter 1.2s cubic-bezier(0.22,1,0.36,1), opacity 1.2s ease-out',
          }}
        />
        {/* 副光晕 1：左上 */}
        <div
          className="absolute rounded-full liuxin-fluid-tl"
          style={{
            left: '20%',
            top: '25%',
            width: 480,
            height: 480,
            marginLeft: -240,
            marginTop: -240,
            background: `radial-gradient(circle, ${tone.secondary} 0%, ${tone.primarySoft} 40%, transparent 70%)`,
            filter: 'blur(25px)',
            mixBlendMode: 'screen',
            willChange: 'transform, opacity',
          }}
        />
        {/* 副光晕 2：右下 */}
        <div
          className="absolute rounded-full liuxin-fluid-br"
          style={{
            right: '15%',
            bottom: '15%',
            width: 540,
            height: 540,
            background: `radial-gradient(circle, ${tone.primarySoft} 0%, ${tone.secondary} 45%, transparent 70%)`,
            filter: 'blur(28px)',
            mixBlendMode: 'screen',
            willChange: 'transform, opacity',
          }}
        />
        {/* 副光晕 3：右上 */}
        <div
          className={`absolute rounded-full liuxin-fluid-tr ${running ? 'is-running' : ''}`}
          style={{
            right: '30%',
            top: '20%',
            width: 280,
            height: 280,
            background: `radial-gradient(circle, ${tone.secondary} 0%, transparent 65%)`,
            filter: 'blur(20px)',
            mixBlendMode: 'screen',
            willChange: 'transform, opacity',
          }}
        />
        {/* 进度 95% 以上：金色微光（达成感） */}
        {showGold && (
          <div
            className="absolute rounded-full liuxin-fluid-gold"
            style={{
              left: '50%',
              top: '45%',
              width: 460,
              height: 460,
              marginLeft: -230,
              marginTop: -230,
              background:
                'radial-gradient(circle, rgba(212,178,122,0.10) 0%, rgba(212,178,122,0.03) 50%, transparent 75%)',
              filter: 'blur(22px)',
              mixBlendMode: 'screen',
              willChange: 'opacity',
            }}
          />
        )}
      </div>

      {/* —— 移动端：纯静态径向渐变，零动画，零 blur，零 mix-blend —— */}
      <div className="liuxin-mobile-only absolute inset-0">
        <div
          className="absolute rounded-full"
          style={{
            left: '50%',
            top: '45%',
            width: '90vw',
            height: '90vw',
            marginLeft: '-45vw',
            marginTop: '-45vw',
            background: `radial-gradient(circle, ${tone.primary} 0%, ${tone.primarySoft} 40%, transparent 70%)`,
            opacity: mainOpacity * 0.85,
            transform: `scale(${mainScale})`,
            transition: 'transform 1.2s ease-out, opacity 1.2s ease-out',
            pointerEvents: 'none',
          }}
        />
        {running && (
          <div
            className="absolute rounded-full"
            style={{
              left: '50%',
              top: '45%',
              width: '70vw',
              height: '70vw',
              marginLeft: '-35vw',
              marginTop: '-35vw',
              background: `radial-gradient(circle, ${tone.primarySoft} 0%, transparent 65%)`,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>
    </div>
  )
}
