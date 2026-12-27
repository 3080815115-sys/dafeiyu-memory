import { parseScope } from './visibility.js'

export function extractSessionHint(agent, payload) {
  const session = agent?.session ?? payload?.session ?? null
  const candidates = [
    session?.sessionKey,
    session?.key,
    payload?.sessionKey,
    typeof session?.id === 'string' ? session.id : null,
    agent?.sessionId,
    payload?.sessionId,
    payload?.agent?.sessionId,
  ]
  return candidates.find((value) => typeof value === 'string' && value.length > 0) || null
}

export function extractSessionId(agent, payload) {
  return (
    (typeof agent?.sessionId === 'string' && agent.sessionId)
    || (typeof payload?.sessionId === 'string' && payload.sessionId)
    || (typeof agent?.session?.id === 'string' && agent.session.id)
    || extractSessionHint(agent, payload)
    || 'unknown'
  )
}

export function scopeFromAgent(agent, payload) {
  const sessionId = extractSessionId(agent, payload)
  const hint = extractSessionHint(agent, payload)
  return parseScope(hint || sessionId, sessionId)
}

export function collectText(messages) {
  if (!Array.isArray(messages)) return ''
  const parts = []
  for (const message of messages) {
    const role = message?.role || message?.kind || ''
    const content = message?.content
    let text = ''
    if (typeof message?.text === 'string') text = message.text
    else if (typeof content === 'string') text = content
    else if (Array.isArray(content)) {
      text = content.map((part) => {
        if (typeof part === 'string') return part
        if (part?.type === 'text') return part.text || ''
        return ''
      }).join('')
    }
    if (text) parts.push(`${role}: ${text}`)
  }
  return parts.join('\n')
}

export function registerHooks(ctx, memory, config, runtime) {
  const buffers = new Map()

  ctx.on('agent/created', (payload) => {
    const agent = payload?.agent
    if (!agent) return
    const scope = scopeFromAgent(agent, payload)
    runtime.attachAgent(agent, scope)
  })

  ctx.on('agent/pre-step', async (payload, next) => {
    const agent = payload?.agent
    const scope = scopeFromAgent(agent, payload)
    const query = collectText(payload?.messages).slice(-2000)
    // 闲聊不检索在 recall.update 内执行；关系 / 约定 / 爸爸等线索仍会召回
    runtime.updateRecall(agent, scope, query)
    if (runtime.emotion?.beforeReply) {
      const result = await runtime.emotion.beforeReply(ctx, {
        scope,
        messages: payload?.messages,
        speakerId: payload?.speakerId || scope.peerId,
        speaker: 'other',
      })
      runtime.updatePresence?.(agent, result.portrait)
    }
    if (typeof next === 'function') return next()
    return payload
  })

  ctx.on('session/event', (session, event) => {
    if (!config.autoCaptureEnabled) return
    const type = event?.type
    if (type !== 'assistant/message' && type !== 'user/message' && type !== 'turn/end') return
    const sessionId = typeof session?.id === 'string' ? session.id : extractSessionId({ session }, event)
    const scope = parseScope(session?.sessionKey || session?.key || sessionId, sessionId)
    const buf = buffers.get(scope.scopeKey) || { turns: 0, texts: [], messages: 0 }
    const text = typeof event?.data?.text === 'string'
      ? event.data.text
      : collectText(event?.data?.messages || event?.data?.content || [])
    if (text) {
      buf.texts.push(text.slice(0, 500))
      buf.messages += 1
    }
    if (type === 'turn/end' || type === 'assistant/message') buf.turns += 1
    buffers.set(scope.scopeKey, buf)

    const turnThreshold = config.autoCaptureTurns ?? 10
    const earlyCount = config.earlyCaptureMessageCount ?? 16
    const softLimit = config.contextWindowSoftLimit ?? 24
    // 每约十轮收一次；同时窗口未满时按条数区间提前收，不能只靠「每 10 轮倒一次」
    const byTurns = buf.turns >= turnThreshold
    const byEarlyWindow = buf.messages >= earlyCount && buf.messages < softLimit
    const byNearFull = buf.messages >= Math.max(earlyCount, softLimit - 2)
    if ((byTurns || byEarlyWindow || byNearFull) && buf.texts.length > 0) {
      const joined = buf.texts.slice(-12).join('\n').slice(0, 1800)
      // 只写入摘要层；整段原文不自动进长期记忆（白名单另走主动写入工具）
      memory.captureRecentSummary(scope, joined, '近期摘要')
      buffers.set(scope.scopeKey, { turns: 0, texts: [], messages: 0 })
    }
  })
}
