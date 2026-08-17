/** 极简沉浸式背景：深空 + 多层蓝色玻璃流态光晕，纯 CSS 动画（GPU 加速） */
export default function ImmersiveBackground({ running = false }: { running?: boolean }) {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-ink-deep" aria-hidden>
      {/* 基础渐变：从中央略浅到四周极深 */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, #161923 0%, #0e1017 45%, #08090d 100%)',
        }}
      />

      {/* —— 蓝色玻璃流态光晕层 —— */}

      {/* 主光晕：中央，慢呼吸 + 漂移 */}
      <div
        className={`absolute rounded-full liuxin-fluid-main ${running ? 'is-running' : ''}`}
        style={{
          left: '50%',
          top: '45%',
          width: 720,
          height: 720,
          marginLeft: -360,
          marginTop: -360,
          background:
            'radial-gradient(circle, rgba(10,132,255,0.18) 0%, rgba(10,132,255,0.06) 35%, transparent 70%)',
          filter: 'blur(30px)',
          mixBlendMode: 'screen',
          willChange: 'transform, opacity',
        }}
      />

      {/* 副光晕 1：左上，反向漂移 */}
      <div
        className="absolute rounded-full liuxin-fluid-tl"
        style={{
          left: '20%',
          top: '25%',
          width: 480,
          height: 480,
          marginLeft: -240,
          marginTop: -240,
          background:
            'radial-gradient(circle, rgba(64,156,255,0.12) 0%, rgba(10,132,255,0.04) 40%, transparent 70%)',
          filter: 'blur(25px)',
          mixBlendMode: 'screen',
          willChange: 'transform, opacity',
        }}
      />

      {/* 副光晕 2：右下，更慢漂移 */}
      <div
        className="absolute rounded-full liuxin-fluid-br"
        style={{
          right: '15%',
          bottom: '15%',
          width: 540,
          height: 540,
          background:
            'radial-gradient(circle, rgba(10,132,255,0.10) 0%, rgba(64,156,255,0.03) 45%, transparent 70%)',
          filter: 'blur(28px)',
          mixBlendMode: 'screen',
          willChange: 'transform, opacity',
        }}
      />

      {/* 副光晕 3：右上小亮点，最快呼吸 */}
      <div
        className={`absolute rounded-full liuxin-fluid-tr ${running ? 'is-running' : ''}`}
        style={{
          right: '30%',
          top: '20%',
          width: 280,
          height: 280,
          background:
            'radial-gradient(circle, rgba(124,180,255,0.14) 0%, transparent 65%)',
          filter: 'blur(20px)',
          mixBlendMode: 'screen',
          willChange: 'transform, opacity',
        }}
      />

      {/* 运行时金色辅助光晕：中央，呼吸 */}
      {running && (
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

      {/* 玻璃质感噪点纹理：极淡，增加质感 */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ opacity: 0.025, mixBlendMode: 'overlay' }}
      >
        <filter id="liuxinNoise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#liuxinNoise)" />
      </svg>
    </div>
  )
}
