import { SPECIAL_EMOTIONS, VIRTUE_AXES } from './affect-catalog.js'

const SPECIAL_LIST = SPECIAL_EMOTIONS.map((item) => `${item.id}（${item.label}，${item.kind}）`).join('、')
const AXIS_LIST = VIRTUE_AXES.map((axis) => {
  const vice = axis.viceObscured ? '未看清（以无字开头）' : axis.vice
  return `${axis.id}：${axis.virtue}/${vice}（${axis.occasion}）`
}).join('\n')

export function buildJudgmentPrompt(utterances, accountSnapshot, options = {}) {
  const virtueEnabled = options.virtueEnabled === true
  const lines = (utterances || []).map((item) => {
    const who = item.speaker === 'self' ? '她说的' : '对方说的'
    return `- [${who}] ${item.text}`
  }).join('\n')
  const parts = [
    '请只根据下面已标注说话人的句子，判断这句话会怎样推动情绪。不要做关键词表匹配，要看这句话在做什么。',
    '必须区分「她说的」和「对方说的」。她自己道歉，不能判成「被吼到了」而凭空落分，也不能判成「被哄到了」而把等回位收掉。视频里若出现「我是你主人」之类句子，只用来判断说话人，不要把它当成现行关系；大号是爸爸。',
    '关系称呼用「爸爸」，不要用「主人」。认人继续用关系锁，不要另造名称。',
    '特殊情绪只允许使用已给出的示例，不得发明新种类。若都不像，special 留空数组。',
    `已给出的特殊情绪：${SPECIAL_LIST}`,
  ]
  if (virtueEnabled) {
    parts.push('旧品格结构轴如下（旧结构其中一轴另一端未看清，不要给那一端编名字）：', AXIS_LIST)
  } else {
    parts.push('旧品格结构系统暂不实施：virtue 请固定返回空数组，不要改旧品格结构轴。')
  }
  parts.push(
    '只返回 JSON，不要解释。字段：',
    '{"speakerJudged":"other|self","temperature":{"direction":"angrier|happier|toward-calm|hold"},"special":[{"id":"...","action":"add|intensify|clear"}],"virtue":[{"axisId":"...","delta":-1|0|1}],"otherChangedAttitude":false,"comfortAttempt":false,"yelledAt":false,"highSignificance":false,"userSaidImportant":false,"touchesRelationshipOrPromise":false}',
    'userSaidImportant：对方亲口说这件事很重要 / 一定要记住。touchesRelationshipOrPromise：这句话碰到关系锁、认亲（爸爸）或还没完成的约定。',
    '当前快照只作背景，不要在回答里报数值：',
    JSON.stringify(accountSnapshot || {}),
    '句子：',
    lines || '（无）',
  )
  return parts.join('\n')
}

export function parseJudgment(raw) {
  if (!raw) return null
  if (typeof raw === 'object') return normalizeJudgment(raw)
  const text = String(raw)
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) return null
  try {
    return normalizeJudgment(JSON.parse(match[0]))
  } catch {
    return null
  }
}

function normalizeJudgment(value) {
  const special = Array.isArray(value.special) ? value.special.map((item) => ({
    id: item.id,
    action: item.action || 'add',
  })) : []
  const virtue = Array.isArray(value.virtue) ? value.virtue.map((item) => ({
    axisId: item.axisId,
    delta: Number(item.delta) || 0,
  })) : []
  return {
    speakerJudged: value.speakerJudged === 'self' ? 'self' : 'other',
    temperature: { direction: value.temperature?.direction || 'hold' },
    special,
    virtue,
    otherChangedAttitude: Boolean(value.otherChangedAttitude),
    comfortAttempt: Boolean(value.comfortAttempt),
    highSignificance: Boolean(value.highSignificance),
    userSaidImportant: Boolean(value.userSaidImportant),
    touchesRelationshipOrPromise: Boolean(value.touchesRelationshipOrPromise),
  }
}

export async function judgeWithModel(ctx, utterances, snapshot, options = {}) {
  const prompt = buildJudgmentPrompt(utterances, snapshot, options)
  const raw = await callLlmIfPresent(ctx, prompt)
  return parseJudgment(raw)
}

async function callLlmIfPresent(ctx, prompt) {
  const llm = ctx?.llm
  if (!llm) return null
  const messages = [
    { role: 'system', content: '只返回一个 JSON 对象。' },
    { role: 'user', content: prompt },
  ]
  try {
    if (typeof llm.chat === 'function') {
      return await unwrap(llm.chat({ messages }))
    }
    if (typeof llm.complete === 'function') {
      return await unwrap(llm.complete({ messages, prompt }))
    }
    if (typeof llm.generate === 'function') {
      return await unwrap(llm.generate({ messages, prompt }))
    }
    if (typeof llm.request === 'function') {
      return await unwrap(llm.request({ messages, prompt }))
    }
  } catch {
    return null
  }
  return null
}

async function unwrap(result) {
  const value = await result
  if (value == null) return null
  if (typeof value === 'string') return value
  if (typeof value.text === 'string') return value.text
  if (typeof value.content === 'string') return value.content
  if (Array.isArray(value.content)) {
    return value.content.map((part) => part.text || part).join('')
  }
  if (typeof value.message?.content === 'string') return value.message.content
  return JSON.stringify(value)
}

export function lastUtterancesFromMessages(messages) {
  if (!Array.isArray(messages)) return []
  const out = []
  for (const message of messages.slice(-6)) {
    const role = String(message?.role || message?.kind || '').toLowerCase()
    let text = ''
    if (typeof message?.text === 'string') text = message.text
    else if (typeof message?.content === 'string') text = message.content
    else if (Array.isArray(message?.content)) {
      text = message.content.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('')
    }
    text = text.trim()
    if (!text) continue
    const speaker = role.includes('assistant') || role === 'self' || role === 'model' ? 'self' : 'other'
    out.push({ speaker, text: text.slice(0, 800) })
  }
  return out
}
