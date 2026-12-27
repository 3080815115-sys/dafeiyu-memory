import fs from 'node:fs'
import path from 'node:path'
import { ensureDir, resolveDataDir } from './paths.js'

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (err) {
    if (err && err.code === 'ENOENT') return fallback
    throw err
  }
}

function writeJson(file, value) {
  const tmp = `${file}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2))
  fs.renameSync(tmp, file)
}

export function createStore(config) {
  const root = ensureDir(resolveDataDir(config))
  const files = {
    memories: path.join(root, 'memories.json'),
    index: path.join(root, 'index.json'),
    ledger: path.join(root, 'dopamine-ledger.json'),
    affect: path.join(root, 'affect.json'),
    meta: path.join(root, 'meta.json'),
  }

  const state = {
    memories: readJson(files.memories, { items: [] }),
    index: readJson(files.index, { records: [] }),
    ledger: readJson(files.ledger, { entries: [] }),
    affect: readJson(files.affect, { accounts: {} }),
    meta: readJson(files.meta, {
      createdAt: new Date().toISOString(),
      dreamEnabled: false,
    }),
  }

  function persist(part) {
    if (part === 'memories' || part === 'all') writeJson(files.memories, state.memories)
    if (part === 'index' || part === 'all') writeJson(files.index, state.index)
    if (part === 'ledger' || part === 'all') writeJson(files.ledger, state.ledger)
    if (part === 'affect' || part === 'all') writeJson(files.affect, state.affect)
    if (part === 'meta' || part === 'all') writeJson(files.meta, state.meta)
  }

  return {
    root,
    state,
    persist,
    listMemories() {
      return state.memories.items
    },
    getMemory(id) {
      return state.memories.items.find((item) => item.id === id) || null
    },
    upsertMemory(item) {
      const items = state.memories.items
      const at = items.findIndex((row) => row.id === item.id)
      if (at >= 0) items[at] = item
      else items.push(item)
      const record = {
        id: item.id,
        layer: item.layer,
        kind: item.kind,
        scopeKey: item.scopeKey,
        scopeKind: item.scopeKind,
        tokens: tokenize(item.searchText || item.summary || item.text || ''),
        updatedAt: item.updatedAt,
        importance: item.importance ?? 0,
        protected: Boolean(item.protected),
        archived: Boolean(item.archived),
        inDailyRecall: item.inDailyRecall !== false && !item.archived && item.kind !== 'source-transcript',
      }
      const records = state.index.records
      const idx = records.findIndex((row) => row.id === item.id)
      if (idx >= 0) records[idx] = record
      else records.push(record)
      persist('all')
      return item
    },
    listIndex() {
      return state.index.records
    },
    listLedger() {
      return state.ledger.entries
    },
    upsertLedger(entry) {
      const entries = state.ledger.entries
      const at = entries.findIndex((row) => row.id === entry.id)
      if (at >= 0) entries[at] = entry
      else entries.push(entry)
      persist('ledger')
      return entry
    },
    getAffect(personKey) {
      return state.affect.accounts[personKey] || null
    },
    upsertAffect(account) {
      state.affect.accounts[account.personKey] = account
      persist('affect')
      return account
    },
    listAffect() {
      return Object.values(state.affect.accounts)
    },
    getMeta() {
      return state.meta
    },
    setMeta(patch) {
      Object.assign(state.meta, patch)
      persist('meta')
      return state.meta
    },
  }
}

export function tokenize(text) {
  return String(text)
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length >= 1)
}
