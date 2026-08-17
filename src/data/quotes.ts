/** 名言库 —— 按主题调性分组，每次专注随机一条 */

import type { ColorTheme } from '../types'

export interface Quote {
  /** 名言正文 */
  text: string
  /** 作者 / 出处（可空） */
  author?: string
}

/** 每个主题对应一组符合其调性的名言 */
export const QUOTES: Record<ColorTheme, Quote[]> = {
  // 苍青 · 苹果蓝 —— 科技、清明、专注当下
  azure: [
    { text: '专注是稀缺资源，比时间更宝贵。', author: 'Cal Newport' },
    { text: '深度工作的能力正变得越来越稀有，同时它的价值也在不断提升。', author: 'Cal Newport' },
    { text: '你无法在分心时完成任何真正重要的事。', author: 'Mihaly Csikszentmihalyi' },
    { text: '简单，是终极的复杂。', author: '达·芬奇' },
    { text: '宁静致远。', author: '诸葛亮' },
    { text: '心若不动，风又奈何。', author: '佚名' },
    { text: '不积跬步，无以至千里。', author: '荀子' },
    { text: '知止而后有定，定而后能静。', author: '《大学》' },
    { text: '一次只做一件事，并把它做到极致。', author: 'Steve Jobs' },
    { text: '真正的专注，是把整个世界关在门外。', author: '佚名' },
  ],

  // 青莲 · 紫罗兰 —— 内省、哲思、灵性
  violet: [
    { text: '静坐常思己过，闲谈莫论人非。', author: '《格言联璧》' },
    { text: '一切唯心造。', author: '《华严经》' },
    { text: '宁静是灵魂的食粮。', author: '塞涅卡' },
    { text: '认识你自己。', author: '苏格拉底' },
    { text: '心外无物，心外无理。', author: '王阳明' },
    { text: '独处时，人才能成为自己。', author: '叔本华' },
    { text: '知人者智，自知者明。', author: '老子' },
    { text: '无欲则刚。', author: '《尚书》' },
    { text: '向外求索，不如向内审视。', author: '荣格' },
    { text: '万物静观皆自得。', author: '程颢' },
  ],

  // 松烟 · 翡翠绿 —— 自然、生机、沉淀
  emerald: [
    { text: '万物并作，吾以观复。', author: '老子' },
    { text: '天地有大美而不言。', author: '庄子' },
    { text: '山静似太古，日长如小年。', author: '唐庚' },
    { text: '采菊东篱下，悠然见南山。', author: '陶渊明' },
    { text: '行到水穷处，坐看云起时。', author: '王维' },
    { text: '一花一世界，一叶一菩提。', author: '《华严经》' },
    { text: '静以修身，俭以养德。', author: '诸葛亮' },
    { text: '不雨花犹落，无风絮自飞。', author: '《碧岩录》' },
    { text: '草木有本心，何求美人折。', author: '张九龄' },
    { text: '坐看苍苔色，欲上人衣来。', author: '王维' },
  ],

  // 蜜蜡 · 暖橙 —— 温暖、行动、坚持
  amber: [
    { text: '千里之行，始于足下。', author: '老子' },
    { text: '锲而不舍，金石可镂。', author: '荀子' },
    { text: '宝剑锋从磨砺出，梅花香自苦寒来。', author: '《警世贤文》' },
    { text: '不积小流，无以成江海。', author: '荀子' },
    { text: '业精于勤，荒于嬉。', author: '韩愈' },
    { text: '只要功夫深，铁杵磨成针。', author: '《方舆胜览》' },
    { text: '路漫漫其修远兮，吾将上下而求索。', author: '屈原' },
    { text: '天行健，君子以自强不息。', author: '《周易》' },
    { text: '世上无难事，只怕有心人。', author: '袁枚' },
    { text: '日日行，不怕千万里。', author: '《增广贤文》' },
  ],

  // 胭脂 · 玫瑰金 —— 柔情、匠心、专注一念
  rose: [
    { text: '一生只够爱一个人。', author: '木心' },
    { text: '从前的日色变得慢，车、马、邮件都慢。', author: '木心' },
    { text: '匠心，是把一件事做到极致。', author: '佚名' },
    { text: '柔情似水，佳期如梦。', author: '秦观' },
    { text: '心心在一艺，其艺必工。', author: '《小窗幽记》' },
    { text: '一念执着，一生坚守。', author: '佚名' },
    { text: '精诚所至，金石为开。', author: '《庄子》' },
    { text: '不为繁华易素心。', author: '《菜根谭》' },
    { text: '宁静以致远，淡泊以明志。', author: '诸葛亮' },
    { text: '守得云开见月明。', author: '《水浒传》' },
  ],
}

/** 随机取一条指定主题的名言 */
export function pickQuote(theme: ColorTheme): Quote {
  const list = QUOTES[theme] ?? QUOTES.azure
  return list[Math.floor(Math.random() * list.length)]
}
