/**
 * 情绪系统。旧品格结构系统代码保留在 affect 里，但配置 virtueEnabled 默认 false：先写入、暂不实施。
 * 本次不把旧品格结构接到多巴胺或杏仁核。
 * 大号关系是爸爸，不是主人。不收录对方提示词包。
 */
import { recordLedger } from './dopamine.js'
import { isChattyQuery } from './recall-gate.js'
import {
  applyJudgment,
  createAccount,
  personKeyFrom,
  renderPortrait,
  summarizeAffect,
  tickAccount,
} from './affect.js'
import { judgeWithModel, lastUtterancesFromMessages } from './judge.js'

export function createEmotionSystem(store, memory, config = {}) {
  const virtueEnabled = config.virtueEnabled === true

  function load(scope, speakerId) {
    const personKey = personKeyFrom(scope, speakerId)
    const existing = store.getAffect(personKey)
    const base = existing || createAccount(personKey, { ...scope, peerId: speakerId || scope?.peerId })
    const ticked = tickAccount(base)
    if (!existing || ticked.updatedAt !== existing.updatedAt) store.upsertAffect(ticked)
    return ticked
  }

  function save(account) {
    return store.upsertAffect(account)
  }

  function portraitFor(scope, speakerId) {
    const account = load(scope, speakerId)
    const text = renderPortrait(account, { virtueEnabled })
    account.lastPortrait = text
    save(account)
    return text
  }

  async function beforeReply(ctx, { scope, messages, speakerId, speaker }) {
    let account = load(scope, speakerId)
    const utterances = lastUtterancesFromMessages(messages)
    const last = [...utterances].reverse().find((item) => item.speaker === 'other') || utterances.at(-1)
    const who = speaker || last?.speaker || 'other'
    const lastText = last?.text || ''
    let judgment = null
    let notes = []
    if (last) {
      judgment = await judgeWithModel(ctx, utterances, summarizeAffect(account, { virtueEnabled }), { virtueEnabled })
    }
    if (judgment) {
      const applied = applyJudgment(account, judgment, who, Date.now(), { virtueEnabled })
      account = applied.account
      notes = applied.notes
      save(account)
      const amy = evaluateForAmygdala({ account, judgment, scope, speaker: who, text: lastText })
      if (amy.shouldArchive && memory) {
        memory.write({
          layer: memory.LAYERS.amygdala,
          kind: 'high-affect',
          scopeKey: scope?.scopeKey,
          scopeKind: scope?.scopeKind,
          peerId: speakerId || scope?.peerId,
          title: '杏仁核档案室',
          summary: amy.reason,
          text: amy.reason,
          protected: true,
          importance: 0.8,
          emotionPending: false,
        })
      }
      const dopa = evaluateForDopamine({ account, judgment, scope, speaker: who })
      if (dopa.shouldNotify && store) {
        recordLedger(store, {
          kind: dopa.kind,
          strength: dopa.strength,
          note: dopa.reason,
        })
      }
    } else {
      save(account)
    }
    const text = renderPortrait(account, { virtueEnabled })
    account.lastPortrait = text
    save(account)
    return { account, judgment, notes, portrait: text }
  }

  /**
   * 杏仁核硬规则只有三条：
   * 1) 用户亲口说重要；
   * 2) 碰到关系锁或还没完成的约定；
   * 3) 高意义可以记。
   * 日常闲聊排除，不进杏仁核档案室。
   * 不把旧品格结构接到杏仁核。
   */
  function evaluateForAmygdala(event) {
    const judgment = event?.judgment
    const text = String(event?.text || '')
    if (isChattyQuery(text) && !judgment?.userSaidImportant && !judgment?.highSignificance && !judgment?.touchesRelationshipOrPromise) {
      return { ready: true, shouldArchive: false, reason: '日常闲聊，不进杏仁核档案室。' }
    }
    const rule1 = Boolean(judgment?.userSaidImportant) || /这很重要|一定要记住|千万别忘|记下来|很要紧/.test(text)
    const rule2 = Boolean(judgment?.touchesRelationshipOrPromise)
      || /关系锁|约定|答应|未完成|爸爸/.test(text)
    const rule3 = Boolean(judgment?.highSignificance)
    const shouldArchive = Boolean(rule1 || rule2 || rule3)
    let reason = '未达到杏仁核硬规则。'
    if (rule1) reason = '用户亲口说重要，记入杏仁核档案室。'
    else if (rule2) reason = '碰到关系锁或未完成约定，记入杏仁核档案室。'
    else if (rule3) reason = '高意义事件，记入杏仁核档案室。'
    return { ready: true, shouldArchive, reason }
  }

  function evaluateForDopamine(event) {
    const account = event?.account
    const judgment = event?.judgment
    if (!account && !judgment) {
      return { ready: true, shouldNotify: false, reason: '没有可通知账本的情绪变化。' }
    }
    let kind = null
    let strength = 0.4
    if (account?.temperature === 6 || (account?.specials || []).some((item) => item.id === 'smug' || item.id === 'happiness' || item.id === 'touched')) {
      kind = 'peak'
      strength = 0.6
    }
    if (account?.temperature === 0 || (account?.specials || []).some((item) => ['grievance', 'guilt', 'downcast', 'fear'].includes(item.id))) {
      kind = 'pain'
      strength = 0.6
    }
    if (judgment?.comfortAttempt && event?.speaker === 'other') {
      kind = 'valued'
      strength = 0.5
    }
    // 旧品格结构轴变化本身不写入多巴胺账本；旧品格结构暂不实施，本次不接线。
    return {
      ready: true,
      shouldNotify: Boolean(kind),
      kind,
      strength,
      reason: kind ? `情绪变化可通知多巴胺账本（${kind}）。完整账本产品化运营尚未验收。` : '本轮情绪变化不必入账。',
    }
  }

  function tickAll() {
    for (const account of store.listAffect()) {
      save(tickAccount(account))
    }
  }

  return {
    status: 'implemented',
    virtueEnabled,
    source: '规划第二节第 5 条；旧品格结构暂不实施（virtueEnabled=false）',
    load,
    save,
    portraitFor,
    beforeReply,
    evaluateForAmygdala,
    evaluateForDopamine,
    tickAll,
    renderPortrait: (account) => renderPortrait(account, { virtueEnabled }),
  }
}

/** 兼容旧入口名，已不再是空占位。 */
export function createEmotionPort(store, memory, config) {
  return createEmotionSystem(store, memory, config)
}
