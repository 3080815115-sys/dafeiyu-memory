/**
 * 空囊规则（用户安装包）。
 * - 空囊 = 现在铺满银河的 5,500 颗 1–2.2px 星尘小星点（createSeaDust 的固定序列，索引即囊号）。
 *   200 缕旋臂星雾是托起旋臂骨架的柔光，不是可分辨的小星点，不算空囊。
 * - 用户每新增一条记忆事件，占掉一个空囊：那颗星尘不再按星尘画，改在原位置画成现在的记忆事件星粒。
 * - 同一条事件再次打开仍占同一颗星：囊号按事件 id 的哈希决定，并记录在本机 localStorage；
 *   已记录的占用不会因为别的事件增删而挪位。
 * - 5,500 个空囊全部占满后，再新增的事件作为额外星点加入（沿用现在记忆星粒的旋臂排布）。
 */

export const SAC_COUNT = 5500
export const SAC_STORE_KEY = 'dafeiyu-memory:star-sacs:v1'

export function hashString(str) {
  let h = 2166136261
  const s = String(str || '')
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function eventOrder(item) {
  const t = Date.parse(item && (item.createdAt || item.updatedAt) || '')
  return Number.isFinite(t) ? t : Number.POSITIVE_INFINITY
}

/**
 * @param {Array<{id:string}>} items 当前记忆事件
 * @param {Record<string, number>} previous 之前记录的 事件id -> 囊号
 * @param {number} sacCount
 * @returns {{ assignment: Record<string, number>, overflow: string[], occupied: Set<number> }}
 */
export function assignSacs(items, previous = {}, sacCount = SAC_COUNT) {
  const list = (Array.isArray(items) ? items : []).filter((it) => it && it.id != null)
  const ids = []
  const seen = new Set()
  for (const it of list) {
    const id = String(it.id)
    if (!seen.has(id)) {
      seen.add(id)
      ids.push(id)
    }
  }
  const assignment = {}
  const occupied = new Set()

  // 1. 先保留已记录的占用（事件仍存在、囊号合法且未被占用）
  for (const id of ids) {
    const slot = previous ? previous[id] : undefined
    if (Number.isInteger(slot) && slot >= 0 && slot < sacCount && !occupied.has(slot)) {
      assignment[id] = slot
      occupied.add(slot)
    }
  }

  // 2. 其余事件（含之前溢出的）按时间先后、再按 id 排序，依次占囊
  const byId = new Map(list.map((it) => [String(it.id), it]))
  const pending = ids
    .filter((id) => assignment[id] === undefined)
    .sort((a, b) => {
      const d = eventOrder(byId.get(a)) - eventOrder(byId.get(b))
      if (d !== 0 && Number.isFinite(d)) return d
      return a.localeCompare(b, 'zh-CN', { numeric: true })
    })

  const overflow = []
  for (const id of pending) {
    if (occupied.size >= sacCount) {
      overflow.push(id)
      continue
    }
    let slot = hashString(id) % sacCount
    let guard = 0
    while (occupied.has(slot) && guard < sacCount) {
      slot = (slot + 1) % sacCount
      guard += 1
    }
    assignment[id] = slot
    occupied.add(slot)
  }
  return { assignment, overflow, occupied }
}

export function loadSacRecord(storage) {
  try {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null)
    if (!store) return {}
    const raw = store.getItem(SAC_STORE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

export function saveSacRecord(assignment, storage) {
  try {
    const store = storage || (typeof localStorage !== 'undefined' ? localStorage : null)
    if (!store) return false
    store.setItem(SAC_STORE_KEY, JSON.stringify(assignment || {}))
    return true
  } catch {
    return false
  }
}
