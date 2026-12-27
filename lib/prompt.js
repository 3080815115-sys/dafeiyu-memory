import { LAYER_LABELS } from './memory.js'
import { shouldAutoRecall } from './recall-gate.js'

export function layerLabel(layerId) {
  return LAYER_LABELS[layerId] || layerId
}

export function formatRecall(hits, skippedChatty = false) {
  if (skippedChatty) {
    return '（本轮判定为日常闲聊，未自动检索；若你在问以前的事、约定或关系，再说清楚一点就会召回。）'
  }
  if (!hits || hits.length === 0) return '（本轮没有进入窗口的长期记忆命中。）'
  const lines = hits.map((hit, i) => {
    const item = hit.item
    const tag = layerLabel(item.layer)
    return `${i + 1}. [${tag}] ${item.summary || item.title || item.id}`
  })
  return `下面是海马体（检索帮手）按当前可见性取回的有限几条，只供本轮参考，不是全部记忆：\n${lines.join('\n')}`
}

export function createRecallState() {
  const byAgent = new WeakMap()
  return {
    bind(agent, memory, config) {
      if (!agent?.ctx?.systemPrompt?.section) return null
      const state = { text: '（本轮尚无命中的长期记忆。）', presence: '（先按平静写这一句，等状态机给出此刻的样子。）' }
      agent.ctx.systemPrompt.section({
        name: 'dafeiyu-memory:recall',
        order: 90,
        text: () => state.text,
        interpolate: false,
        replacement: '召回的记忆已更新。',
        retirement: '召回的记忆不再适用。',
      })
      agent.ctx.systemPrompt.section({
        name: 'dafeiyu-memory:presence',
        order: 70,
        text: () => '你此刻的样子（先写成这样再开口；按主场 / 拉扯 / 旁边杵着，三五行，不列清单、不报数值）：\n' + (state.presence || ''),
        interpolate: false,
        replacement: '此刻的样子已更新。',
        retirement: '此刻的样子不再适用。',
      })
      byAgent.set(agent, state)
      return state
    },
    update(agent, memory, scope, query, config) {
      let state = byAgent.get(agent)
      if (!state && agent) state = this.bind(agent, memory, config)
      if (!state) return []
      if (!shouldAutoRecall(query, config)) {
        state.text = formatRecall([], true)
        return []
      }
      const hits = memory.search(query || '', scope, {
        topK: config.topK,
        threshold: config.similarityThreshold,
        recentSlots: config.recentMemoryCount,
      })
      state.text = formatRecall(hits, false)
      return hits
    },
    updatePresence(agent, text, memory, config) {
      let state = byAgent.get(agent)
      if (!state && agent) state = this.bind(agent, memory, config)
      if (!state) return
      state.presence = text
    },
  }
}
