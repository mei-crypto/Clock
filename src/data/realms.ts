/** 境界定义 —— 21 阶，从初心到无极 */
export interface Realm {
  id: number
  name: string
  /** 副标题/称谓 */
  title: string
  /** 诗意描述 */
  description: string
  /** 进入此境界所需累计专注秒数 */
  thresholdSec: number
  /** 单字图标符号 */
  icon: string
  /** 主色（在界面上点缀） */
  color: string
  /** 阶段：地/人/天/道/真 */
  tier: 'earth' | 'human' | 'sky' | 'tao' | 'truth'
}

/**
 * 21 个境界，按累计专注小时数升序
 * 灵感取自《庄子》《老子》《黄帝内经》与禅宗语境
 */
export const REALMS: Realm[] = [
  // —— 地阶 · 筑基 ——
  { id: 0,  name: '初心',   title: '初入流心',   description: '心初动，意未凝，万象伊始。',         thresholdSec: 0,             icon: '◇', color: '#5f6470', tier: 'earth' },
  { id: 1,  name: '静心',   title: '心初静',     description: '万缘暂歇，一念初生。',               thresholdSec: 3600,          icon: '◇', color: '#7a8290', tier: 'earth' },
  { id: 2,  name: '入门',   title: '初窥门径',   description: '专注之始，始于足下。',               thresholdSec: 3 * 3600,      icon: '◆', color: '#9aa3b1', tier: 'earth' },
  { id: 3,  name: '渐入',   title: '渐入佳境',   description: '心手相应，渐入佳境。',               thresholdSec: 8 * 3600,      icon: '◆', color: '#b3bdc9', tier: 'earth' },

  // —— 人阶 · 入世 ——
  { id: 4,  name: '通微',   title: '通微',       description: '见微知著，心细如发。',               thresholdSec: 15 * 3600,     icon: '◈', color: '#9ecdff', tier: 'human' },
  { id: 5,  name: '通玄',   title: '通玄',       description: '玄之又玄，众妙之门。',               thresholdSec: 25 * 3600,     icon: '◈', color: '#6db3ff', tier: 'human' },
  { id: 6,  name: '知微',   title: '知微',       description: '知几其神，一叶知秋。',               thresholdSec: 40 * 3600,     icon: '✦', color: '#3e9bff', tier: 'human' },
  { id: 7,  name: '知机',   title: '知机',       description: '机动于心，神会于物。',               thresholdSec: 60 * 3600,     icon: '✦', color: '#0a84ff', tier: 'human' },
  { id: 8,  name: '知命',   title: '知命',       description: '尽人事，知天命。',                   thresholdSec: 90 * 3600,     icon: '✧', color: '#7c5fff', tier: 'human' },

  // —— 天阶 · 出世 ——
  { id: 9,  name: '守一',   title: '守一',       description: '抱元守一，心不外驰。',               thresholdSec: 130 * 3600,    icon: '✧', color: '#9a6fff', tier: 'sky' },
  { id: 10, name: '问道',   title: '问道',       description: '道可道，非常道。',                   thresholdSec: 180 * 3600,    icon: '✷', color: '#b676ff', tier: 'sky' },
  { id: 11, name: '闻道',   title: '闻道',       description: '上士闻道，勤而行之。',               thresholdSec: 240 * 3600,    icon: '✷', color: '#c876e8', tier: 'sky' },
  { id: 12, name: '上士',   title: '上士',       description: '上士闻道，勤而行之。',               thresholdSec: 320 * 3600,    icon: '❖', color: '#d4b27a', tier: 'sky' },
  { id: 13, name: '真人',   title: '真人',       description: '真人者，纯素之谓也。',               thresholdSec: 420 * 3600,    icon: '❖', color: '#e8cb9c', tier: 'sky' },

  // —— 道阶 · 通玄 ——
  { id: 14, name: '至人',   title: '至人',       description: '至人无己，神人无功。',               thresholdSec: 550 * 3600,    icon: '◉', color: '#f0d5a8', tier: 'tao' },
  { id: 15, name: '圣人',   title: '圣人',       description: '圣人无常心，以百姓心为心。',         thresholdSec: 720 * 3600,    icon: '◉', color: '#fde68a', tier: 'tao' },
  { id: 16, name: '神人',   title: '神人',       description: '神人无功，圣人无名。',               thresholdSec: 920 * 3600,    icon: '☀', color: '#fbbf24', tier: 'tao' },
  { id: 17, name: '天人',   title: '天人',       description: '天人合一，万物一马。',               thresholdSec: 1180 * 3600,   icon: '☀', color: '#f59e0b', tier: 'tao' },

  // —— 真阶 · 圆满 ——
  { id: 18, name: '大觉',   title: '大觉',       description: '大觉方明，本来无一物。',             thresholdSec: 1500 * 3600,   icon: '✺', color: '#d97706', tier: 'truth' },
  { id: 19, name: '圆满',   title: '圆满',       description: '圆满菩提，归无所得。',               thresholdSec: 1900 * 3600,   icon: '✺', color: '#b45309', tier: 'truth' },
  { id: 20, name: '无极',   title: '无极',       description: '无极而太极，物极必反。心无止境。',   thresholdSec: 2500 * 3600,   icon: '∞', color: '#92400e', tier: 'truth' },
]

/** 阶段标签 */
export const TIER_LABELS: Record<Realm['tier'], string> = {
  earth: '地阶',
  human: '人阶',
  sky: '天阶',
  tao: '道阶',
  truth: '真阶',
}

/** 根据累计专注秒数计算当前境界 */
export function getRealmBySec(totalSec: number): Realm {
  let current = REALMS[0]
  for (const r of REALMS) {
    if (totalSec >= r.thresholdSec) current = r
    else break
  }
  return current
}

/** 获取下一个境界（无下一个时返回 null） */
export function getNextRealm(currentId: number): Realm | null {
  return REALMS.find((r) => r.id === currentId + 1) ?? null
}

/** 计算当前境界进度（0-1，到下一境界） */
export function getRealmProgress(totalSec: number): {
  current: Realm
  next: Realm | null
  progress: number
  /** 距下一境界剩余秒数 */
  remainingSec: number
} {
  const current = getRealmBySec(totalSec)
  const next = getNextRealm(current.id)
  if (!next) {
    return { current, next: null, progress: 1, remainingSec: 0 }
  }
  const span = next.thresholdSec - current.thresholdSec
  const passed = totalSec - current.thresholdSec
  return {
    current,
    next,
    progress: Math.max(0, Math.min(1, passed / span)),
    remainingSec: Math.max(0, next.thresholdSec - totalSec),
  }
}
