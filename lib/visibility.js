/**
 * 会话可见性。设计口径：群聊不召回大号私聊记忆。
 * 同一条大肥鱼的桌宠（捉虫）与 QQ 共用一份记忆：默认不按会话隔成互不相通的三份库。
 * 这是本包检索时要执行的规则，不是对线上 AstrBot 实例「已经做到」的断言。
 *
 * 若当前 QQ 通道提供 qqbot:${appId}:${scope}:${peerId} 这种会话键，能解析则用它；
 * 否则退回到 DSH sessionId。记忆包只需和实际在用的 QQ 通道同 profile。
 */

export function parseScope(raw, sessionId) {
  const text = String(raw || '')
  const qq = text.match(/^qqbot:([^:]+):([^:]+):(.+)$/)
  if (qq) {
    const scope = qq[2]
    const kind = scope === 'group' || scope === 'guild' ? 'group' : scope === 'c2c' || scope === 'direct' ? 'c2c' : scope
    return {
      channel: 'qqbot',
      appId: qq[1],
      scopeKind: kind,
      peerId: qq[3],
      scopeKey: text,
      sessionId: sessionId || null,
    }
  }
  // 桌宠 / 本机会话：仍给出可解析的 scope，但共享记忆模式下不靠 scopeKey 把库拆开
  return {
    channel: 'dsh',
    appId: null,
    scopeKind: 'session',
    peerId: sessionId || text || 'unknown',
    scopeKey: `dsh:session:${sessionId || text || 'unknown'}`,
    sessionId: sessionId || text || null,
  }
}

export function canRecall(item, currentScope, config) {
  if (!item || item.archived || item.inDailyRecall === false) return false
  if (item.kind === 'source-transcript') return false
  const allowGroupPrivate = config.allowGroupRecallPrivate === true
  if (!allowGroupPrivate && currentScope.scopeKind === 'group') {
    if (item.scopeKind === 'c2c' || isDadPrivateScope(item, config)) return false
  }

  // 关系锁、全局稳定档案、杏仁核：跨身体可读（群聊仍受上面私聊封锁）
  if (item.kind === 'relationship-lock' || item.global === true) {
    if (currentScope.scopeKind === 'group' && (item.scopeKind === 'c2c' || isDadPrivateScope(item, config))) {
      return allowGroupPrivate
    }
    return true
  }

  const shared = config.sharedMemoryAcrossBodies !== false && config.isolateSessions === false
  if (shared) {
    // 同一条大肥鱼共用一套：桌宠与 QQ 不按 sessionKey 拆库；仍守群聊私聊边界
    if (item.layer === 'neocortex-profile' || item.layer === 'amygdala' || item.layer === 'neocortex-diary' || item.layer === 'neocortex-source' || item.layer === 'edge' || item.layer === 'archive' || item.layer === 'hippocampus-cortex') {
      return true
    }
    return true
  }

  // 旧的按会话隔离（仅当 isolateSessions=true 时）
  if (config.isolateSessions !== false && item.scopeKey && currentScope.scopeKey) {
    if (item.layer === 'neocortex-profile' || item.layer === 'amygdala') {
      if (item.scopeKind === 'c2c' && currentScope.scopeKind === 'c2c' && item.peerId === currentScope.peerId) return true
      if (item.global === true && currentScope.scopeKind !== 'group') return true
    }
    if (item.scopeKey !== currentScope.scopeKey && item.layer !== 'neocortex-profile' && item.layer !== 'amygdala') {
      return false
    }
  }
  return true
}

export function isDadPrivateScope(item, config) {
  const dadPeers = config.dadPeerIds || []
  if (dadPeers.length === 0) return item.scopeKind === 'c2c'
  return item.scopeKind === 'c2c' && dadPeers.includes(item.peerId)
}
