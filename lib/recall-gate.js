/**
 * 闲聊不检索判定，以及值得写入长期记忆的白名单。
 * 依据：本包已锁定的检索规则、摘要写入与杏仁核规则。
 */

/** 白名单四条：点名记住、稳定偏好、重要约定、已核对的结论 */
export const WRITE_WHITELIST_KINDS = [
  'named-remember',
  'preference',
  'open-promise',
  'verified-conclusion',
]

export const WRITE_WHITELIST_LABELS = {
  'named-remember': '点名记住',
  preference: '稳定偏好',
  'open-promise': '重要约定',
  'verified-conclusion': '已核对的结论',
}

const RECALL_HINTS = [
  /以前|上次|那天|那天说|记得|记不记得|你还记得|还记得吗|我们约定|约定|关系锁|爸爸|稳定档案|长期记忆/,
  /你说过|我说过|别忘|不要忘|提醒我|你记着|点名记住|我喜欢|我讨厌|边界|不要再/,
  /什么时候|哪天|谁是|叫什么|叫我|称呼/,
]

const CHATTY_SHORT = /^(你好|嗨|哈喽|在吗|吃了吗|早安|晚安|哈哈哈+|嗯+|哦+|好的|行|拜拜|晚安安|摸摸|抱抱)[\s!！。.~～]*$/u

/**
 * 日常闲聊 → true（默认不自动检索）；明显在问以前的事 / 相关话题 → false（应召回）。
 */
export function isChattyQuery(text) {
  const raw = String(text || '').trim()
  if (!raw) return true
  // 取末尾用户侧文本做粗判（hook 里常拼了多轮 role: text）
  const lines = raw.split(/\n+/).map((line) => line.replace(/^(user|human|other|assistant|self|model)\s*:\s*/i, '').trim()).filter(Boolean)
  const focus = (lines.slice(-3).join(' ') || raw).slice(-800)
  if (RECALL_HINTS.some((re) => re.test(focus))) return false
  const last = lines.at(-1) || focus
  if (last.length <= 24 && CHATTY_SHORT.test(last)) return true
  // 没有明显「问以前的事 / 关系 / 约定」线索时，按闲聊处理
  return true
}

export function shouldAutoRecall(query, config = {}) {
  if (config.skipChattyRecall === false) return true
  return !isChattyQuery(query)
}

export function isWhitelistKind(kind) {
  return WRITE_WHITELIST_KINDS.includes(kind)
}

export function normalizeWhitelistKind(kind) {
  const raw = String(kind || '').trim()
  const map = {
    'named-remember': 'named-remember',
    remember: 'named-remember',
    memorize: 'named-remember',
    preference: 'preference',
    prefer: 'preference',
    'open-promise': 'open-promise',
    promise: 'open-promise',
    agreement: 'open-promise',
    boundary: 'open-promise',
    'verified-conclusion': 'verified-conclusion',
    conclusion: 'verified-conclusion',
    verified: 'verified-conclusion',
  }
  return map[raw] || null
}
