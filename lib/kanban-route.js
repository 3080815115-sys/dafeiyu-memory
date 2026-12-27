/**
 * 看板 HTTP 路由：GET /dafeiyu-memory/kanban-snapshot
 * 挂到宿主 webServer，供侧栏客户端拉取真实记忆数据。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import os from 'node:os'
import { buildKanbanSnapshot } from './kanban-snapshot.js'
import { readHostMemoryFeed } from './feed-read.js'

const BG_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'bg')

export function readMemoryFeed(memory, config) {
  const feed = readHostMemoryFeed(undefined, config && config.dataDir ? config.dataDir : null)
  // 以内存中的记忆库为准（刚写入、尚未落盘的差异也能读到）
  try {
    if (memory && memory.store) feed.memoryItems = memory.store.listMemories().slice()
  } catch {}
  try {
    if (memory && memory.store) feed.meta = memory.store.getMeta()
  } catch {}
  return feed
}

function serveStaticMedia(req, res, filePath, contentType) {
  if (!fs.existsSync(filePath)) {
    sendJson(res, 404, { status: 'error', label: 'asset-not-found' })
    return
  }
  const stat = fs.statSync(filePath)
  const total = stat.size
  res.setHeader('Content-Type', contentType)
  res.setHeader('Accept-Ranges', 'bytes')
  res.setHeader('Cache-Control', 'public, max-age=86400')
  const range = req.headers && req.headers.range
  if (range && typeof range === 'string') {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim())
    if (match) {
      const start = match[1] ? Number.parseInt(match[1], 10) : 0
      const end = match[2] ? Math.min(Number.parseInt(match[2], 10), total - 1) : total - 1
      if (Number.isFinite(start) && Number.isFinite(end) && start <= end && start < total) {
        res.statusCode = 206
        res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`)
        res.setHeader('Content-Length', String(end - start + 1))
        fs.createReadStream(filePath, { start, end }).pipe(res)
        return
      }
    }
  }
  res.statusCode = 200
  res.setHeader('Content-Length', String(total))
  fs.createReadStream(filePath).pipe(res)
}

export const KANBAN_ROUTE_PREFIX = '/dafeiyu-memory'

export function writeSnapshotFile(storeRoot, snapshot) {
  if (!storeRoot) return null
  const file = path.join(storeRoot, 'kanban-snapshot.json')
  const tmp = `${file}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(snapshot, null, 2))
  fs.renameSync(tmp, file)
  return file
}

export function refreshAndPersist(memory, emotion, config) {
  const snapshot = buildKanbanSnapshot(memory, emotion, config)
  writeSnapshotFile(memory.store.root, snapshot)
  return snapshot
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(body)
}

/**
 * @param {object} ctx cordis ctx（须 inject webServer）
 * @param {{ memory, emotion, config, getSnapshot?: Function }} runtime
 */
export function registerKanbanRoute(ctx, runtime) {
  if (!ctx?.webServer?.register) {
    console.warn('[dafeiyu-memory] webServer 不可用，看板快照路由未挂上；侧栏将无法拉到真实记忆。')
    return () => {}
  }
  const getSnapshot = () => {
    if (typeof runtime.getSnapshot === 'function') return runtime.getSnapshot()
    return refreshAndPersist(runtime.memory, runtime.emotion, runtime.config)
  }
  // 启动时先写一份，方便排障
  try { getSnapshot() } catch (err) {
    console.warn('[dafeiyu-memory] 初次写看板快照失败：', err && err.message ? err.message : err)
  }

  const dispose = ctx.webServer.register({
    kind: 'prefix',
    path: KANBAN_ROUTE_PREFIX,
    handler: async (req, res) => {
      try {
        const url = new URL(req.url || '/', 'http://localhost')
        const rest = decodeURIComponent(url.pathname.slice(KANBAN_ROUTE_PREFIX.length)).replace(/^\//, '')
        if (rest === 'assets/bg/dafeiyu-bg-loop.mp4' || rest === 'assets/bg/dafeiyu-bg-poster.jpg') {
          const isVideo = rest.endsWith('.mp4')
          serveStaticMedia(req, res, path.join(BG_DIR, isVideo ? 'dafeiyu-bg-loop.mp4' : 'dafeiyu-bg-poster.jpg'), isVideo ? 'video/mp4' : 'image/jpeg')
          return
        }
        if (rest === 'memory-feed') {
          if ((req.method || 'GET').toUpperCase() !== 'GET') {
            sendJson(res, 405, { status: 'error', label: 'method-not-allowed' })
            return
          }
          sendJson(res, 200, readMemoryFeed(runtime.memory, runtime.config))
          return
        }
        if (rest === 'kanban-snapshot' || rest === '') {
          if ((req.method || 'GET').toUpperCase() !== 'GET') {
            sendJson(res, 405, { status: 'error', label: 'method-not-allowed' })
            return
          }
          const snapshot = getSnapshot()
          sendJson(res, 200, snapshot)
          return
        }
        sendJson(res, 404, { status: 'error', label: 'not-found', path: rest })
      } catch (err) {
        if (!res.destroyed && !res.writableEnded) {
          sendJson(res, 500, {
            status: 'error',
            label: 'internal-error',
            note: err && err.message ? err.message : String(err),
          })
        }
      }
    },
  })
  if (ctx.effect) {
    ctx.effect(() => () => {
      if (typeof dispose === 'function') dispose()
    }, 'dafeiyu-memory:kanban-route')
  }
  return dispose
}
