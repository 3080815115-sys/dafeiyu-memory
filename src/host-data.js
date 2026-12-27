/**
 * 宿主记忆数据拉取与归一化适配器（0.5.4）。
 * 1. 优先请求 /dafeiyu-memory/memory-feed（直读 dafeiyu-memory + dafeiyu-phone/phone-notes.json + meta.json）
 * 2. 次选请求 /dafeiyu-memory/kanban-snapshot（兼容 dafeiyu-memory 内嵌模式）
 * 3. 支持 phone-notes.json 的 { browsingNotes, wishlist } 结构并与 memories.json 汇入条目去重
 * 4. 用户安装包不带预填记忆：宿主未连通或没有记忆时，返回空列表，星海只剩空囊小星点。
 */
import { LAYER_ORDER, mapRawLayerToBucket } from './layer-names.js'

function mountPrefix() {
  if (typeof document === 'undefined' || !document.baseURI) return ''
  try {
    const u = new URL(document.baseURI)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return ''
    return u.pathname.replace(/\/[^/]*\.html?$/i, '').replace(/\/+$/, '')
  } catch {
    return ''
  }
}

export function formatShanghaiTime(iso) {
  if (!iso) return '未知时间'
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
  }).format(new Date(t)) + '（UTC+8）'
}

export function formatShortShanghai(iso) {
  if (!iso) return '暂无记录'
  const t = Date.parse(iso)
  if (!Number.isFinite(t)) return String(iso)
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(t))
}

export function formatMonthDayShanghai(iso) {
  if (!iso) return ''
  const t = Date.parse(iso)
  if (!Number.isFinite(t)) return ''
  const parts = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(t))
  const m = parts.find((p) => p.type === 'month')?.value || ''
  const d = parts.find((p) => p.type === 'day')?.value || ''
  return m && d ? `${m}.${d}` : ''
}

export function classifySource(item) {
  const bag = [
    item.source,
    item.sourceType,
    item.channel,
    item.platform,
    item.origin,
    item.kind,
    item.category,
    item._phoneBucket,
    item.scopeKey,
    item.scopeKind,
    item.title,
    Array.isArray(item.tags) ? item.tags.join(' ') : '',
  ].filter(Boolean).join(' ').toLowerCase()

  if (
    bag.includes('phone') ||
    bag.includes('phone-note') ||
    bag.includes('browsingnotes') ||
    bag.includes('wishlist') ||
    bag.includes('zhongcao') ||
    bag.includes('种草') ||
    bag.includes('小笔记') ||
    bag.includes('刷视频') ||
    bag.includes('douyin') ||
    bag.includes('xiaohongshu') ||
    bag.includes('bilibili-phone') ||
    bag.includes('手机探索')
  ) {
    const merged = Boolean(item.merged || item.syncedToMemory || bag.includes('汇入') || bag.includes('merged'))
    const isWishlist = bag.includes('wishlist') || bag.includes('种草') || bag.includes('zhongcao')
    const subLabel = merged
      ? '汇入共用记忆'
      : (isWishlist ? '种草本' : '刷视频小笔记')
    return { source: 'phone', sourceSub: subLabel }
  }

  if (
    bag.includes('screen') ||
    bag.includes('看屏') ||
    bag.includes('screen-watch') ||
    bag.includes('desktop-watch')
  ) {
    return { source: 'pet', sourceSub: '看屏观察' }
  }

  if (
    bag.includes('pet') ||
    bag.includes('voice') ||
    bag.includes('桌宠') ||
    bag.includes('语音') ||
    bag.includes('live-pet') ||
    bag.includes('companion')
  ) {
    return { source: 'pet', sourceSub: '语音对话归档' }
  }

  if (
    bag.includes('qq') ||
    bag.includes('onebot') ||
    bag.includes('napcat') ||
    bag.includes('private') ||
    bag.includes('group')
  ) {
    return { source: 'qq', sourceSub: bag.includes('group') ? 'QQ 群聊' : 'QQ 对话' }
  }

  return { source: 'qq', sourceSub: 'QQ 对话' }
}

function clampHeat(val, fallback = 0.55) {
  const n = Number(val)
  if (!Number.isFinite(n)) return fallback
  if (n > 1 && n <= 100) return Math.max(0.05, Math.min(1, n / 100))
  return Math.max(0.05, Math.min(1, n))
}

function normalizeDedupeKey(title, text) {
  const clean = (s) => String(s || '').toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, '').trim()
  const t = clean(title)
  const b = clean(text).slice(0, 48)
  return t ? `${t}::${b.slice(0, 24)}` : b
}

function normalizeMemoryItem(raw, idx) {
  const layer = mapRawLayerToBucket(raw.layer || raw.bucket)
  const { source, sourceSub } = classifySource(raw)
  const text = String(raw.text || raw.content || raw.summary || raw.note || '').trim()
  const title = String(raw.title || text.slice(0, 18) || '未命名记忆').trim()
  const updatedAt = raw.updatedAt || raw.savedAt || raw.createdAt || raw.ts || ''
  const heat = clampHeat(raw.heat ?? raw.strength ?? raw.importance ?? raw.score, layer === 'archive' ? 0.2 : 0.65)
  const tags = Array.isArray(raw.tags)
    ? raw.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6)
    : []

  return {
    id: String(raw.id || `mem-${layer}-${idx}`),
    layer,
    rawLayer: String(raw.layer || layer),
    source,
    sourceSub,
    title,
    shortDate: formatMonthDayShanghai(updatedAt),
    text: text || title,
    heat,
    protected: Boolean(raw.protected || raw.pinned || raw.locked),
    status: raw.protected ? '长期锁定' : (layer === 'archive' ? '自然降温归档' : '活跃记忆'),
    updatedAt,
    updatedAtDisplay: formatShanghaiTime(updatedAt),
    tags,
  }
}

function flattenPhoneNotesInput(phoneNotes) {
  if (!phoneNotes) return []
  if (Array.isArray(phoneNotes)) return phoneNotes
  if (typeof phoneNotes !== 'object') return []
  const list = []
  if (Array.isArray(phoneNotes.browsingNotes)) {
    for (const n of phoneNotes.browsingNotes) {
      if (n && typeof n === 'object') list.push({ ...n, category: n.category || 'browsingNotes', _phoneBucket: 'browsingNotes' })
    }
  }
  if (Array.isArray(phoneNotes.wishlist)) {
    for (const n of phoneNotes.wishlist) {
      if (n && typeof n === 'object') list.push({ ...n, category: n.category || 'wishlist', _phoneBucket: 'wishlist' })
    }
  }
  if (list.length > 0) return list
  if (Array.isArray(phoneNotes.notes)) return phoneNotes.notes
  if (Array.isArray(phoneNotes.items)) return phoneNotes.items
  return []
}

function normalizePhoneNote(raw, idx) {
  const isWishlist =
    raw._phoneBucket === 'wishlist' ||
    String(raw.category || raw.kind || raw.type || '').toLowerCase().includes('wish') ||
    String(raw.category || raw.kind || '').includes('种草')
  const merged = Boolean(raw.merged || raw.syncedToMemory || raw.importedToMemory)
  const text = String(raw.note || raw.summary || raw.text || raw.content || raw.reason || '').trim()
  const title = String(raw.title || raw.name || raw.item || text.slice(0, 18) || '手机探索笔记').trim()
  const updatedAt = raw.updatedAt || raw.savedAt || raw.createdAt || raw.ts || ''
  const tags = [
    isWishlist ? '种草本' : '刷视频小笔记',
    ...(merged ? ['已汇入共用记忆'] : []),
    ...(Array.isArray(raw.tags) ? raw.tags.map((t) => String(t)) : []),
  ].slice(0, 6)

  return {
    id: String(raw.id || `phone-note-${idx}`),
    layer: merged ? 'long' : 'edge',
    rawLayer: merged ? 'phone-merged' : (isWishlist ? 'phone-wishlist' : 'phone-browsing'),
    source: 'phone',
    sourceSub: merged ? '汇入共用记忆' : (isWishlist ? '种草本' : '刷视频小笔记'),
    title,
    shortDate: formatMonthDayShanghai(updatedAt),
    text: text || title,
    heat: clampHeat(raw.heat ?? raw.importance, merged ? 0.78 : 0.62),
    protected: false,
    status: merged ? '已汇入共用记忆' : (isWishlist ? '种草本待分享' : '手机探索沉淀'),
    updatedAt,
    updatedAtDisplay: formatShanghaiTime(updatedAt),
    tags,
  }
}

export function buildMaintenanceMeta(meta, connected) {
  const lastDecayAt = meta && (meta.lastDecayAt || meta.lastMaintenanceAt || meta.updatedAt) || null
  const now = Date.now()
  const ts = lastDecayAt ? Date.parse(lastDecayAt) : NaN
  const ageHours = Number.isFinite(ts) ? Math.max(0, (now - ts) / 3600000) : null

  let state = 'standby'
  let label = '每日整理 · 待机'
  if (Number.isFinite(ageHours)) {
    if (ageHours <= 36) {
      state = 'ok'
      label = '每日整理 · 正常'
    } else {
      state = 'stale'
      label = '每日整理 · 待巡检'
    }
  } else if (!connected) {
    state = 'ok'
    label = '每日整理 · 正常'
  }

  return {
    state,
    label,
    lastDecayAt,
    lastDecayShort: lastDecayAt ? formatShortShanghai(lastDecayAt) : '暂无记录',
    lastDecayFull: lastDecayAt ? formatShanghaiTime(lastDecayAt) : '尚未记录最近一次每日整理',
    relationshipLock: (meta && meta.relationshipLock) || '爸爸（核心关系锁）',
    dreamEnabled: Boolean(meta && meta.dreamEnabled),
  }
}

// 用户安装包不带任何预填记忆或演示数据：没有记忆时就是空的记忆列表。
export const EMPTY_MEMORY_FEED = (() => {
  const countsByLayer = Object.fromEntries(LAYER_ORDER.map((k) => [k, 0]))
  return {
    mode: 'empty',
    modeLabel: '',
    connected: false,
    meta: buildMaintenanceMeta(null, false),
    items: [],
    isFallbackItems: false,
    countsByLayer,
  }
})()

// 兼容旧引用名：这里同样是空列表，不含任何条目。
export const DEMO_MEMORY_FEED = EMPTY_MEMORY_FEED

// 系统自动写入的关系锁不是用户新增的记忆事件，不占空囊、不画成事件星。
export function isSystemSeededItem(raw) {
  return Boolean(raw && raw.kind === 'relationship-lock')
}

export function normalizeFeedPayload(payload) {
  if (!payload || typeof payload !== 'object') return EMPTY_MEMORY_FEED

  const items = []
  const seenIds = new Set()
  const seenKeys = new Set()

  const tryPush = (item) => {
    if (!item) return
    const contentKey = normalizeDedupeKey(item.title, item.text)
    if (seenIds.has(item.id)) return
    if (contentKey && seenKeys.has(contentKey)) return
    seenIds.add(item.id)
    if (contentKey) seenKeys.add(contentKey)
    items.push(item)
  }

  // 1. memories.json 条目优先（若手机笔记已汇入共用记忆，保留 memories.json 的主条目避免重复）
  const rawMems = Array.isArray(payload.memoryItems) ? payload.memoryItems : []
  rawMems.forEach((raw, idx) => {
    if (isSystemSeededItem(raw)) return
    tryPush(normalizeMemoryItem(raw, idx))
  })

  // 2. phone-notes.json 条目（支持数组、{ browsingNotes, wishlist }、{ notes }、{ items }）
  const rawPhone = flattenPhoneNotesInput(payload.phoneNotes)
  rawPhone.forEach((raw, idx) => {
    tryPush(normalizePhoneNote(raw, idx))
  })

  // 3. 兼容 dafeiyu-memory/kanban-snapshot 的 buckets 结构
  if (!items.length && payload.buckets && typeof payload.buckets === 'object') {
    for (const [bucketKey, list] of Object.entries(payload.buckets)) {
      if (!Array.isArray(list)) continue
      list.forEach((card, idx) => {
        const lineText = Array.isArray(card.lines)
          ? card.lines.map((l) => l && l.text).filter(Boolean).join('\n')
          : ''
        if (isSystemSeededItem(card)) return
        tryPush(normalizeMemoryItem({
          ...card,
          layer: card.layer || bucketKey,
          text: lineText || card.text || card.summary || card.title,
        }, idx))
      })
    }
  }

  items.sort((a, b) => (b.heat - a.heat) || String(b.updatedAt).localeCompare(String(a.updatedAt)))

  const countsByLayer = Object.fromEntries(LAYER_ORDER.map((k) => [k, 0]))
  for (const it of items) {
    countsByLayer[it.layer] = (countsByLayer[it.layer] || 0) + 1
  }

  return {
    mode: payload.connected ? 'live' : 'demo',
    modeLabel: payload.connected ? '宿主实时' : '离线预览',
    connected: Boolean(payload.connected),
    meta: buildMaintenanceMeta(payload.meta, Boolean(payload.connected)),
    items,
    isFallbackItems: false,
    countsByLayer,
  }
}

export async function fetchMemoryFeed() {
  if (typeof fetch !== 'function') return EMPTY_MEMORY_FEED
  // 仅供包外预览页注入演示占位；安装包本身不带任何演示数据。
  if (typeof window !== 'undefined' && window.__DFY_PREVIEW_FEED__) {
    return normalizeFeedPayload(window.__DFY_PREVIEW_FEED__)
  }
  const prefix = mountPrefix()
  const urls = [
    prefix + '/dafeiyu-memory/memory-feed',
    prefix + '/dafeiyu-memory/kanban-snapshot',
  ]
  for (const url of urls) {
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' })
      if (!res.ok) continue
      const json = await res.json()
      if (json && (json.status === 'ok' || json.connected || Array.isArray(json.memoryItems) || json.buckets)) {
        const normalized = normalizeFeedPayload(json)
        if (normalized.connected || url.endsWith('/dafeiyu-memory/memory-feed')) return normalized
      }
    } catch {
      // 忽略单路失败，尝试下一路由或回退离线预览
    }
  }
  return EMPTY_MEMORY_FEED
}
