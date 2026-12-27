import { newId, nowIso } from './ids.js'

/** 正式账本五类：被看重；兴奋/正向高峰；痛苦/边界；纠正；主动提起权 */
export const LEDGER_KINDS = ['valued', 'peak', 'pain', 'correction', 'raise-first']

export function recordLedger(store, partial) {
  const entry = {
    id: partial.id || newId('da'),
    memoryId: partial.memoryId || null,
    kind: partial.kind,
    strength: partial.strength ?? 0.5,
    raiseFirst: partial.kind === 'raise-first' || Boolean(partial.raiseFirst),
    note: partial.note || '',
    createdAt: nowIso(),
  }
  return store.upsertLedger(entry)
}

/**
 * 保护资格只由规则授予：
 * 关系锁、稳定偏好、明确边界、未完成约定、用户点名记住，
 * 以及账本里的被看重 / 痛苦 / 纠正。
 * 不要用模型随手给的重要性数字自动进保护。
 * peak（兴奋高峰）只记事件，不单独自动授予长期保护。
 */
export function shouldProtectByRules(item, store, config = {}) {
  if (!item) return false
  if (item.kind === 'relationship-lock') return true
  if (item.kind === 'named-remember') return true
  if (item.kind === 'preference' || item.kind === 'boundary' || item.kind === 'open-promise' || item.kind === 'verified-conclusion') {
    if (item.layer === 'neocortex-profile' || item.layer === 'neocortex-diary') return true
  }
  return protectionFromLedger(item, store, config)
}

export function protectionFromLedger(item, store, config = {}) {
  if (!item) return false
  if (item.kind === 'relationship-lock') return true
  if ((item.kind === 'preference' || item.kind === 'boundary' || item.kind === 'open-promise' || item.kind === 'named-remember' || item.kind === 'verified-conclusion')
    && (item.layer === 'neocortex-profile' || item.layer === 'neocortex-diary')) {
    return true
  }
  // 明确禁止：模型随手重要性自动进保护
  if (config.protectByModelImportance === true && (item.importance ?? 0) >= (config.legacyProtectThreshold ?? 0.6)) {
    return Boolean(item.protected)
  }
  const allowed = new Set(item.dopamineIds || [])
  for (const entry of store.listLedger()) {
    if (entry.memoryId === item.id || allowed.has(entry.id)) {
      if (entry.kind === 'valued' || entry.kind === 'pain' || entry.kind === 'correction') return true
    }
  }
  return false
}
