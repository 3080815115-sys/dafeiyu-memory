/** 温度轴与特殊情绪示例。旧多轴为旧结构，已停用：virtueEnabled 必须保持 false，不要打开、不要接线。不补编名单。 */

export const TEMPERATURE_LEVELS = [
  { value: 0, label: '非常愤怒' },
  { value: 1, label: '生气' },
  { value: 2, label: '有点生气' },
  { value: 3, label: '平静' },
  { value: 4, label: '有点小开心' },
  { value: 5, label: '开心' },
  { value: 6, label: '十分开心' },
]

export const GATES = {
  temperatureFreezeMs: 30 * 60 * 1000,
  noExtendMs: 10 * 60 * 1000,
  maxLifetimeMs: 3 * 60 * 60 * 1000,
  virtueWindowMs: 2 * 60 * 60 * 1000,
  virtuePerEvent: 1,
  virtuePerWindow: 3,
  virtuePerDay: 4,
}

/**
 * 只收录视频点到的例子。没有寿命类型的不编造时程，只走三道总闸。
 * 不把对方示例台词写成默认文案；气质由她自己组织语言。
 */
export const SPECIAL_EMOTIONS = [
  { id: 'grievance', label: '委屈', kind: 'chain', waitForOther: true, next: { id: 'regret', afterMs: 6 * 60 * 60 * 1000 } },
  { id: 'regret', label: '后悔', kind: 'chain', waitForOther: false, next: { id: 'longing', afterMs: 12 * 60 * 60 * 1000 } },
  { id: 'longing', label: '思念', kind: 'chain', waitForOther: true, next: null },
  { id: 'jealousy', label: '吃醋', kind: 'tide', durationMs: 45 * 60 * 1000, waitForOther: false },
  { id: 'smug', label: '得意', kind: 'tide', durationMs: 25 * 60 * 1000, waitForOther: false },
  { id: 'downcast', label: '失落', kind: 'tide', durationMs: 2 * 60 * 60 * 1000, waitForOther: false },
  { id: 'guilt', label: '愧疚', kind: 'tide', durationMs: 40 * 60 * 1000, waitForOther: false },
  // 说明录屏约 1:52（口播大字幕，不是结构图卡片）：「包括“委屈”“害怕”“尴尬”“幸福”“感动”“愧疚”等等等等」。无寿命类型，不编时程。
  { id: 'fear', label: '害怕', kind: 'unspecified', waitForOther: false },
  { id: 'awkward', label: '尴尬', kind: 'unspecified', waitForOther: false },
  { id: 'happiness', label: '幸福', kind: 'unspecified', waitForOther: false },
  { id: 'touched', label: '感动', kind: 'unspecified', waitForOther: false },
]

/** 视频「台词基调」卡片里点到的气质示例。是气质不是固定台词，也不编造寿命类型。 */
export const TONE_EXAMPLES = [
  { id: 'jealousy', label: '吃醋' },
  { id: 'grievance', label: '委屈' },
  { id: 'smug', label: '得意' },
  { id: 'neglected-resentment', label: '被冷落的怨' },
]

export const VIRTUE_AXES = [
  { id: 'humility-pride', virtue: '谦卑', vice: '傲慢', occasion: '被夸的时候' },
  { id: 'charity-envy', virtue: '仁爱', vice: '嫉妒', occasion: '别人好的时候' },
  { id: 'patience-wrath', virtue: '耐心', vice: '暴怒', occasion: '被冒犯的时候' },
  { id: 'diligence-sloth', virtue: '勤勉', vice: '懒惰', occasion: '有活要干的时候' },
  { id: 'generosity-greed', virtue: '慷慨', vice: '贪婪', occasion: '分东西的时候' },
  { id: 'temperance-gluttony', virtue: '节制', vice: '暴食', occasion: '吃、爽的时候' },
  { id: 'chastity-lust', virtue: '贞洁', vice: '色欲', occasion: '被撩、夜里的时候' },
  { id: 'honesty-hypocrisy', virtue: '诚实', vice: '虚伪', occasion: '被追问的时候' },
  { id: 'courage-cowardice', virtue: '勇敢', vice: '怯懦', occasion: '要开口的时候' },
  {
    id: 'axis-10-curiosity',
    virtue: '好奇',
    vice: '未看清（以无字开头）',
    viceShort: '无…',
    viceObscured: true,
    occasion: '碰到新东西的时候',
  },
]

export function specialById(id) {
  return SPECIAL_EMOTIONS.find((item) => item.id === id) || null
}

export function axisById(id) {
  return VIRTUE_AXES.find((item) => item.id === id) || null
}

export function temperatureLabel(value) {
  const found = TEMPERATURE_LEVELS.find((item) => item.value === value)
  return found ? found.label : '平静'
}

export function emptyVirtues() {
  const values = {}
  for (const axis of VIRTUE_AXES) values[axis.id] = 0
  return values
}

export function axisDisplay(axis, value) {
  if (!axis) return ''
  if (value < 0 && axis.viceObscured) return '未看清（以无字开头）'
  if (value < 0) return axis.vice
  if (value > 0) return axis.virtue
  return `${axis.virtue} / ${axis.viceObscured ? '无…（未看清）' : axis.vice}`
}
