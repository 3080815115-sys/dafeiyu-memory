/**
 * 只读记忆聚合：读取该用户自己的 memories.json、meta.json 与 phone-notes.json。
 * 不写入任何数据，也不附带任何预填记忆。
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

function resolveDshHome() {
  return process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
}

function safeReadJson(filePath) {
  try {
    if (!fs.existsSync(filePath)) return { exists: false, data: null }
    const raw = fs.readFileSync(filePath, 'utf8').trim()
    if (!raw) return { exists: true, data: null }
    return { exists: true, data: JSON.parse(raw) }
  } catch (err) {
    return { exists: true, data: null, error: err && err.message ? err.message : String(err) }
  }
}

export function extractPhoneNotesList(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw
  if (typeof raw !== 'object') return []
  const combined = []
  if (Array.isArray(raw.browsingNotes)) {
    for (const entry of raw.browsingNotes) {
      if (entry && typeof entry === 'object') {
        combined.push({ ...entry, category: entry.category || 'browsingNotes', _phoneBucket: 'browsingNotes' })
      }
    }
  }
  if (Array.isArray(raw.wishlist)) {
    for (const entry of raw.wishlist) {
      if (entry && typeof entry === 'object') {
        combined.push({ ...entry, category: entry.category || 'wishlist', _phoneBucket: 'wishlist' })
      }
    }
  }
  if (combined.length > 0) return combined
  if (Array.isArray(raw.notes)) return raw.notes
  if (Array.isArray(raw.items)) return raw.items
  return []
}

export function readHostMemoryFeed(dshHome = resolveDshHome(), dataDir = null) {
  const memoryDir = dataDir ? path.resolve(dataDir) : path.join(dshHome, 'data', 'dafeiyu-memory')
  const phoneDir = path.join(dshHome, 'data', 'dafeiyu-phone')
  const memRes = safeReadJson(path.join(memoryDir, 'memories.json'))
  const metaRes = safeReadJson(path.join(memoryDir, 'meta.json'))
  const phoneRes = safeReadJson(path.join(phoneDir, 'phone-notes.json'))
  const memoryItems = Array.isArray(memRes.data?.items)
    ? memRes.data.items
    : (Array.isArray(memRes.data) ? memRes.data : [])
  return {
    status: 'ok',
    connected: true,
    generatedAt: new Date().toISOString(),
    memoryItems,
    phoneNotes: extractPhoneNotesList(phoneRes.data),
    meta: metaRes.data && typeof metaRes.data === 'object' ? metaRes.data : null,
  }
}
