import { newId, nowIso } from './ids.js'
import { tokenize } from './store.js'
import { canRecall } from './visibility.js'
import { protectionFromLedger, recordLedger, shouldProtectByRules } from './dopamine.js'

const LAYERS = {
  prefrontal: 'prefrontal',
  hippocampusCortex: 'hippocampus-cortex',
  edge: 'edge',
  neocortexDiary: 'neocortex-diary',
  neocortexProfile: 'neocortex-profile',
  neocortexSource: 'neocortex-source',
  archive: 'archive',
  amygdala: 'amygdala',
}

/** 对外白话层名。存储仍用上面的稳定 id；召回、看板、README 必须显示白话。海马体是检索帮手，不是一层仓库。 */
export const LAYER_LABELS = {
  prefrontal: '上下文窗口',
  'hippocampus-cortex': '摘要层',
  edge: '边缘记忆',
  'neocortex-diary': '长期记忆',
  'neocortex-profile': '长期记忆',
  'neocortex-source': '长期记忆',
  archive: '遗忘归档',
  amygdala: '杏仁核档案室',
}

export const MODULE_LABELS = {
  forgetting: '遗忘曲线',
  adjudication: '海马体（检索帮手）',
  dopamine: '多巴胺账本',
  dream: '后台整理',
  emotion: '情绪系统',
  virtue: '旧品格结构系统（旧结构已停用）',
  relationshipLock: '关系锁',
}

export function createMemorySystem(store, config) {
  function write(partial) {
    const item = {
      id: partial.id || newId(partial.layer || 'mem'),
      layer: partial.layer,
      kind: partial.kind,
      scopeKey: partial.scopeKey,
      scopeKind: partial.scopeKind,
      peerId: partial.peerId || null,
      global: Boolean(partial.global),
      title: partial.title || '',
      summary: partial.summary || '',
      text: partial.text || '',
      searchText: partial.searchText || [partial.title, partial.summary, partial.text].filter(Boolean).join(' '),
      importance: partial.importance ?? 0.3,
      protected: Boolean(partial.protected),
      archived: Boolean(partial.archived),
      inDailyRecall: partial.inDailyRecall !== false,
      dopamineIds: partial.dopamineIds || [],
      emotionPending: Boolean(partial.emotionPending),
      createdAt: partial.createdAt || nowIso(),
      updatedAt: nowIso(),
    }
    if (!item.protected && shouldProtectByRules(item, store, config)) {
      item.protected = true
    }
    return store.upsertMemory(item)
  }

  function search(query, currentScope, options = {}) {
    const topK = options.topK ?? config.topK ?? 5
    const threshold = options.threshold ?? config.similarityThreshold ?? 0.15
    const recentSlots = options.recentSlots ?? config.recentMemoryCount ?? 0
    const qTokens = new Set(tokenize(query))
    const scored = []
    for (const record of store.listIndex()) {
      const item = store.getMemory(record.id)
      if (!canRecall({ ...record, ...item }, currentScope, config)) continue
      const overlap = record.tokens.filter((token) => qTokens.has(token)).length
      const denom = Math.max(qTokens.size, 1)
      let score = overlap / denom
      if (item.protected) score += 0.05
      score += dopamineBoost(item)
      score += recencyBoost(item)
      if (score >= threshold) scored.push({ item, score, source: 'index' })
    }
    scored.sort((a, b) => b.score - a.score)
    const picked = scored.slice(0, topK)
    if (recentSlots > 0) {
      const recent = recentCandidates(currentScope, picked.map((row) => row.item.id), recentSlots)
      for (const row of recent) picked.push(row)
    }
    return picked.slice(0, topK + recentSlots)
  }

  function recentCandidates(currentScope, excludedIds, slots) {
    const excluded = new Set(excludedIds)
    return store
      .listMemories()
      .filter((item) => item.layer === LAYERS.hippocampusCortex)
      .filter((item) => canRecall(item, currentScope, config))
      .filter((item) => !excluded.has(item.id))
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
      .slice(0, slots)
      .map((item) => ({ item, score: 0, source: 'recent-slot' }))
  }

  function dopamineBoost(item) {
    if (!item.dopamineIds || item.dopamineIds.length === 0) return 0
    const ledger = new Map(store.listLedger().map((row) => [row.id, row]))
    let boost = 0
    for (const id of item.dopamineIds) {
      const entry = ledger.get(id)
      if (!entry) continue
      if (entry.kind === 'valued' || entry.kind === 'pain' || entry.kind === 'correction') boost += 0.08
      if (entry.raiseFirst === true || entry.kind === 'raise-first') boost += 0.05
    }
    return Math.min(boost, 0.25)
  }

  function recencyBoost(item) {
    const ts = Date.parse(item.updatedAt || item.createdAt || '')
    if (!Number.isFinite(ts)) return 0
    const days = (Date.now() - ts) / 86400000
    if (days <= 2) return 0.08
    if (days <= 7) return 0.04
    return 0
  }

  function ensureRelationshipLock() {
    // 用户安装套件不自动写入关系锁。已有条目原样返回，没有则不新建。
    return store.listMemories().find((item) => item.kind === 'relationship-lock') || null
  }

  function captureRecentSummary(scope, text, title) {
    return write({
      layer: LAYERS.hippocampusCortex,
      kind: 'recent-summary',
      scopeKey: scope.scopeKey,
      scopeKind: scope.scopeKind,
      peerId: scope.peerId,
      title: title || '近期摘要',
      summary: text.slice(0, 400),
      text,
      importance: 0.35,
    })
  }

  /** 经历日记：只应由白名单路径显式写入，不要把整段聊天原文自动塞进来。 */
  function captureDiary(scope, text, title) {
    return write({
      layer: LAYERS.neocortexDiary,
      kind: 'diary',
      scopeKey: scope.scopeKey,
      scopeKind: scope.scopeKind,
      peerId: scope.peerId,
      title: title || '经历日记',
      summary: text.slice(0, 400),
      text,
      importance: 0.4,
    })
  }

  function applyDailyDecay() {
    const rate = config.decayRate ?? 0.005
    const archiveAfterDays = config.archiveAfterDays ?? 120
    const archiveBelow = config.archiveBelow ?? 0.25
    const changed = []
    for (const item of store.listMemories()) {
      // 关系锁、规则保护、账本保护：不参与每日衰减
      const protectedByRule = item.protected
        || item.kind === 'relationship-lock'
        || protectionFromLedger(item, store, config)
      if (protectedByRule || item.archived) {
        if (!item.protected && protectedByRule && item.kind === 'relationship-lock') {
          store.upsertMemory({ ...item, protected: true, updatedAt: nowIso() })
        }
        continue
      }
      const next = { ...item, importance: Math.max(0, (item.importance ?? 0) - rate), updatedAt: nowIso() }
      const ageDays = (Date.now() - Date.parse(item.createdAt || item.updatedAt || '')) / 86400000
      if (Number.isFinite(ageDays) && ageDays >= archiveAfterDays && next.importance < archiveBelow) {
        next.archived = true
        next.inDailyRecall = false
        // 遗忘归档：默认不物理删除；层名对外显示为遗忘归档
        if (next.layer === LAYERS.hippocampusCortex || next.layer === LAYERS.edge) {
          next.layer = LAYERS.archive
        }
      } else if ((next.importance ?? 0) < 0.35 && next.layer === LAYERS.hippocampusCortex) {
        // 浅层不太重要、慢慢变淡 → 边缘记忆
        next.layer = LAYERS.edge
      }
      store.upsertMemory(next)
      changed.push(next.id)
    }
    store.setMeta({ lastDecayAt: nowIso() })
    return changed
  }

  return {
    LAYERS,
    LAYER_LABELS,
    MODULE_LABELS,
    store,
    write,
    search,
    ensureRelationshipLock,
    captureRecentSummary,
    captureDiary,
    applyDailyDecay,
    getRelationshipLock() {
      return store.listMemories().find((item) => item.kind === 'relationship-lock') || null
    },
  }
}
