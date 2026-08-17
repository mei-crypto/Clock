import { memo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useFocusStore } from '../store/focusStore'
import { useThemeColors } from '../hooks/useThemeColors'

interface Props {
  /** idle 状态用较大字号；专注中用较小字号避免干扰 */
  variant?: 'idle' | 'running'
}

/** 名言展示 —— 每次专注开始时按主题调性随机挑选，整段会话期间保持不变 */
function QuoteBlockBase({ variant = 'idle' }: Props) {
  const currentQuote = useFocusStore((s) => s.currentQuote)
  const theme = useThemeColors()

  // 专注中字号更小、透明度略低，避免干扰主视线
  const textSize = variant === 'running' ? 'text-[11.5px]' : 'text-[13px]'
  const authorSize = variant === 'running' ? 'text-[9.5px]' : 'text-[10.5px]'
  const textOpacity = variant === 'running' ? 0.65 : 0.85

  return (
    <AnimatePresence mode="wait">
      {currentQuote && (
        <motion.div
          key={currentQuote.text + variant}
          className="w-full flex flex-col items-center text-center"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p
            className={`${textSize} leading-[1.7] font-display max-w-[300px]`}
            style={{ color: `rgba(${theme.primaryRgb}, ${textOpacity})` }}
          >
            {currentQuote.text}
          </p>
          {currentQuote.author && (
            <span className={`mt-2 ${authorSize} tracking-[0.15em] text-text-quaternary whitespace-nowrap`}>
              —— {currentQuote.author}
            </span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default memo(QuoteBlockBase)
