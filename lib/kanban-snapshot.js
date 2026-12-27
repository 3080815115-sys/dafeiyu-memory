/**
 * 看板快照：把记忆库 / 情绪 / 多巴胺整理成侧栏可消费的 JSON。
 * 没有条目时返回空层，不用假示意卡片冒充已接入。
 */
import { LAYER_LABELS } from './memory.js'
import { TEMPERATURE_LEVELS } from './affect-catalog.js'
import { renderPortrait } from './affect.js'

const MOOD_COLORS = {
  0: '#c43c34',
  1: '#d45a3a',
  2: '#c4845c',
  3: '#8a8f99',
  4: '#6a8eb8',
  5: '#3d78c8',
  6: '#2f62e0',
}

const KIND_LABEL = {
  chain: '链条型',
  tide: '潮汐型',
  wait: '等回位',
  unspecified: '未标类型',
}

function layerBucket(layer) {
  switch (layer) {
    case 'prefrontal':
      return 'front'
    case 'hippocampus-cortex':
      return 'recap'
    case 'neocortex-diary':
    case 'neocortex-profile':
    case 'neocortex-source':
      return 'long'
    case 'amygdala':
      return 'source'
    case 'edge':
      return 'edge'
    case 'archive':
      return 'archive'
    default:
      return null
  }
}

function longSub(layer) {
  if (layer === 'neocortex-diary') return '经历日记'
  if (layer === 'neocortex-profile') return '稳定档案'
  if (layer === 'neocortex-source') return '原文底稿'
  return null
}

function cardFromItem(item) {
  const title = item.title || item.summary?.slice(0, 24) || LAYER_LABELS[item.layer] || '记忆'
  const date = formatDate(item.updatedAt || item.createdAt)
  const body = String(item.text || item.summary || '').trim()
  const lines = []
  if (item.kind === 'relationship-lock') {
    lines.push({ who: '大肥鱼', text: item.summary || body || '' })
  } else if (body) {
    lines.push({ who: '大肥鱼', text: body.slice(0, 280) })
  } else if (item.summary) {
    lines.push({ who: '大肥鱼', text: String(item.summary).slice(0, 280) })
  }
  return {
    id: item.id,
    title,
    date,
    kind: item.kind || '',
    layer: item.layer,
    layerLabel: LAYER_LABELS[item.layer] || item.layer,
    longSub: longSub(item.layer),
    protected: Boolean(item.protected),
    importance: item.importance ?? 0,
    lines,
  }
}

function formatDate(iso) {
  if (!iso) return ''
  const t = Date.parse(iso)
  if (!Number.isFinite(t)) return String(iso)
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(t)) + '（上海时区）'
}

function lifeLabel(special, now = Date.now()) {
  if (special.waitForOther || special.kind === 'chain' && !special.expiresAt) {
    return { type: '等回位', life: '等对方开口', remain: 1 }
  }
  if (special.kind === 'chain') {
    return { type: '链条型', life: '会转到下一环', remain: remainOf(special, now) }
  }
  if (special.kind === 'tide') {
    return { type: '潮汐型', life: '过一阵自己散', remain: remainOf(special, now) }
  }
  return { type: KIND_LABEL[special.kind] || '未标类型', life: '按总闸收束', remain: remainOf(special, now) }
}

function remainOf(special, now) {
  if (!special.expiresAt) return 0.5
  const end = Date.parse(special.expiresAt)
  const start = Date.parse(special.startedAt) || now
  if (!Number.isFinite(end) || end <= start) return 0
  return Math.max(0, Math.min(1, (end - now) / (end - start)))
}

function pickEmotion(store, config) {
  const accounts = store.listAffect()
  const account = accounts.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))[0]
  const moods = TEMPERATURE_LEVELS.map((m) => ({
    level: m.value,
    name: m.label,
    color: MOOD_COLORS[m.value] || '#8a8f99',
  }))
  if (!account) {
    return {
      status: 'ok',
      label: '已接入 · 暂无情绪账',
      note: '情绪系统已接入记忆插件。还没有人账时保持空档，不编造示意。',
      mood: 3,
      moods,
      tags: [],
      brief: ['主场先是这一刻的心情：平静。还没有挂着的特殊情绪。'],
      connected: true,
    }
  }
  const tags = (account.specials || []).slice(0, 3).map((s) => {
    const life = lifeLabel(s)
    return {
      name: s.label,
      type: life.type,
      life: life.life,
      remain: life.remain,
    }
  })
  const brief = String(account.lastPortrait || renderPortrait(account, { virtueEnabled: config?.virtueEnabled === true }))
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 5)
  return {
    status: 'ok',
    label: '已接入',
    note: '来自 dafeiyu-memory 情绪账本，不是示意。',
    mood: Number.isFinite(account.temperature) ? account.temperature : 3,
    moods,
    tags,
    brief: brief.length ? brief : ['主场先是这一刻的心情：' + (TEMPERATURE_LEVELS.find((m) => m.value === account.temperature)?.label || '平静') + '。'],
    connected: true,
    personKey: account.personKey,
    updatedAt: account.updatedAt,
  }
}

function hippoPanel(config, counts) {
  return {
    status: 'ok',
    label: '已接入',
    note: '海马体是检索帮手，不是一层仓库。下面是当前召回规则与可检索条数，不是编造分数。',
    topK: config?.topK ?? 5,
    similarityThreshold: config?.similarityThreshold ?? 0.15,
    recentMemoryCount: config?.recentMemoryCount ?? 0,
    skipChattyRecall: config?.skipChattyRecall !== false,
    searchable: counts.searchable,
    total: counts.total,
  }
}

function dopaminePanel(store) {
  const entries = store.listLedger()
  const byKind = {}
  for (const row of entries) {
    const k = row.kind || 'unknown'
    byKind[k] = (byKind[k] || 0) + 1
  }
  return {
    status: 'ok',
    label: entries.length ? '已接入' : '已接入 · 账本为空',
    note: '多巴胺是独立账本。保护只按规则授予，不靠模型随手打分。',
    total: entries.length,
    byKind,
  }
}

export function buildKanbanSnapshot(memory, emotion, config = {}) {
  const store = memory.store
  const buckets = {
    front: [],
    recap: [],
    long: [],
    source: [],
    edge: [],
    archive: [],
  }
  let searchable = 0
  const items = store.listMemories()
  for (const item of items) {
    const bucket = layerBucket(item.layer)
    if (!bucket) continue
    buckets[bucket].push(cardFromItem(item))
    if (!item.archived && item.inDailyRecall !== false) searchable += 1
  }
  for (const key of Object.keys(buckets)) {
    buckets[key].sort((a, b) => String(b.date).localeCompare(String(a.date)))
  }
  const counts = {
    total: items.length,
    searchable,
    byBucket: Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, v.length])),
  }
  return {
    status: 'ok',
    label: '已接入',
    connected: true,
    generatedAt: new Date().toISOString(),
    source: 'dafeiyu-memory',
    layers: buckets,
    counts,
    emotion: pickEmotion(store, config),
    hippo: hippoPanel(config, counts),
    dopamine: dopaminePanel(store),
    relationshipLock: (() => {
      const lock = items.find((item) => item.kind === 'relationship-lock')
      return lock
        ? { present: true, summary: lock.summary || '' }
        : { present: false, summary: '' }
    })(),
    meta: store.getMeta(),
  }
}

export function emptyUnconnectedSnapshot(reason) {
  return {
    status: 'unconnected',
    label: '未接入记忆宿主',
    connected: false,
    note: reason || '侧栏未能读到 dafeiyu-memory 快照。',
    layers: { front: [], recap: [], long: [], source: [], edge: [], archive: [] },
    counts: { total: 0, searchable: 0, byBucket: {} },
    emotion: null,
    hippo: null,
    dopamine: null,
  }
}
