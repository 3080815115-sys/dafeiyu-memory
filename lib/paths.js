import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export function resolveDataDir(config) {
  if (config.dataDir) return path.resolve(config.dataDir)
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  return path.join(home, 'data', 'dafeiyu-memory')
}

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
  return dir
}
