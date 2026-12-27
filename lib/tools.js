import { recordLedger } from './dopamine.js'
import {
  WRITE_WHITELIST_KINDS,
  WRITE_WHITELIST_LABELS,
  isWhitelistKind,
  normalizeWhitelistKind,
} from './recall-gate.js'

export function registerTools(ctx, memory, config, runtime) {
  if (!ctx.tools?.register) return

  const recallImpl = async (args) => {
    const agent = runtime.currentAgent?.()
    const scope = runtime.currentScope?.(agent) || { scopeKey: 'dsh:session:unknown', scopeKind: 'session', peerId: 'unknown' }
    // 主动工具召回不受「闲聊不检索」限制：用户明确要求查记忆
    const hits = memory.search(args.query || '', scope, {
      topK: args.limit || config.topK,
      threshold: config.similarityThreshold,
      recentSlots: 0,
    })
    if (hits.length === 0) return '没有在当前可见范围内找到相关记忆。'
    return hits.map((hit, i) => {
      const label = memory.LAYER_LABELS?.[hit.item.layer] || hit.item.layer
      return `${i + 1}. [${label}] ${hit.item.summary || hit.item.title}`
    }).join('\n')
  }

  ctx.tools.register({
    name: 'recall_long_term_memory',
    description: '从大肥鱼长期记忆里检索与当前问题相关的有限几条。遵守群聊不召回大号私聊记忆的可见性规则。桌宠与 QQ 共用同一份记忆。',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: '检索用的问题或关键词' },
        limit: { type: 'number', description: '最多返回条数' },
      },
      required: ['query'],
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    execute: recallImpl,
  })

  if (config.enableMemorizeTool === true) {
    ctx.tools.register({
      name: 'memorize_long_term_memory',
      description: '用户明确要求记住时，把白名单内容写入长期记忆。白名单仅四条：点名记住、稳定偏好、重要约定、已核对的结论。禁止把玩笑、协商过程、整段原文写成事实。',
      parameters: {
        type: 'object',
        properties: {
          text: { type: 'string', description: '要记住的内容（不要写玩笑当事实）' },
          kind: {
            type: 'string',
            description: `白名单种类：${WRITE_WHITELIST_KINDS.join(' / ')}（点名记住 / 稳定偏好 / 重要约定 / 已核对结论）`,
          },
        },
        required: ['text', 'kind'],
      },
      output: {
        schema: { type: 'string' },
        render: (_args, value) => [{ type: 'text', text: value }],
      },
      async execute(args) {
        const agent = runtime.currentAgent?.()
        const scope = runtime.currentScope?.(agent) || { scopeKey: 'dsh:session:unknown', scopeKind: 'session', peerId: 'unknown' }
        const kind = normalizeWhitelistKind(args.kind)
        if (!kind || !isWhitelistKind(kind)) {
          return `拒绝写入：kind 必须是白名单四条之一（${WRITE_WHITELIST_KINDS.join(' / ')}）。玩笑、协商过程、整段原文不进长期记忆。`
        }
        const text = String(args.text || '').trim()
        if (!text) return '拒绝写入：内容为空。'
        if (/开玩笑|逗你玩|假的|不是真的|玩笑/.test(text) && kind !== 'named-remember') {
          return '拒绝写入：疑似玩笑，禁止把玩笑写成事实。若用户点名要记住，请用 named-remember 并去掉玩笑语气。'
        }
        const layer = kind === 'named-remember' && /日记|今天|经过/.test(text)
          ? memory.LAYERS.neocortexDiary
          : memory.LAYERS.neocortexProfile
        const item = memory.write({
          layer,
          kind,
          scopeKey: scope.scopeKey,
          scopeKind: scope.scopeKind,
          peerId: scope.peerId,
          global: true,
          title: WRITE_WHITELIST_LABELS[kind] || '主动写入',
          summary: text.slice(0, 400),
          text,
          importance: 0.7,
          protected: true,
        })
        // 写入时账本标明强化/保护；保护由规则授予，不靠模型打分
        const ledgerKind = kind === 'open-promise' ? 'valued' : kind === 'preference' ? 'valued' : 'valued'
        const entry = recordLedger(memory.store, {
          memoryId: item.id,
          kind: ledgerKind,
          strength: 0.7,
          raiseFirst: kind === 'named-remember' || kind === 'open-promise',
          note: `主动写入：${WRITE_WHITELIST_LABELS[kind]}`,
        })
        memory.write({ ...item, dopamineIds: [...(item.dopamineIds || []), entry.id], protected: true })
        return `已按白名单记下（${WRITE_WHITELIST_LABELS[kind]} / ${item.id}）。`
      },
    })
  }
}
