import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
const esbuildCandidates = [
  'esbuild',
  '/tmp/dfy-brain-build/node_modules/esbuild/lib/main.js',
]
let esbuild
for (const c of esbuildCandidates) {
  try {
    esbuild = c.startsWith('/')
      ? (await import(pathToFileURL(c).href)).default ?? (await import(pathToFileURL(c).href))
      : require(c)
    if (esbuild && esbuild.build) break
  } catch {}
}
if (!esbuild || !esbuild.build) {
  throw new Error('找不到 esbuild。请在本目录 npm install esbuild 后重跑 node build.mjs。预构建的 client/client.js 已随包提供，安装 DSH 插件不必再构建。')
}

const root = here
const outfile = join(root, 'client', 'client.js')
mkdirSync(join(root, 'client'), { recursive: true })

// 0.5.4 视频与封面继续通过 index.js Range 206 静态路由秒开，不往 client.js 塞 base64 视频
const result = await esbuild.build({
  absWorkingDir: root,
  entryPoints: ['src/client-entry.js'],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2020',
  write: false,
  external: ['react', 'react/jsx-runtime'],
  legalComments: 'none',
  minify: false,
  charset: 'utf8',
})

const bundled = result.outputFiles[0].text
const wrapped = `/**
 * dafeiyu-memory client half (0.5.4). Built from src/ via node build.mjs.
 * ModuleLoader id 必须等于 package.json 的 name。
 */
(() => {
const MODULE_ID = 'dafeiyu-memory';
function alreadyRegistered() {
  const factories = window.__ModuleLoader__ && window.__ModuleLoader__.factories;
  return factories !== undefined && typeof factories.has === 'function' && factories.has(MODULE_ID);
}
if (!alreadyRegistered()) {
window.__ModuleLoader__.load({
  id: MODULE_ID,
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
${bundled}
    var React = require('react');
    var client = (module.exports.createClient || exports.createClient)(React);
    return { inject: client.inject, apply: client.apply };
  },
});
}
})();
`

writeFileSync(outfile, wrapped)
console.log('wrote', outfile, 'bytes', Buffer.byteLength(wrapped))
