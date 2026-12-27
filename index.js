/**
 * dafeiyu-memory — 用户安装包宿主半（0.5.8 记忆全貌套件）。
 * 记忆后端沿用原 dafeiyu-memory（记忆写入、召回、日常维护）。
 * 侧栏「记忆全貌」由本包客户端半提供记忆星海画面。
 * 看板路由 /dafeiyu-memory 同时提供：
 *   GET /dafeiyu-memory/kanban-snapshot
 *   GET /dafeiyu-memory/memory-feed
 *   GET /dafeiyu-memory/assets/bg/dafeiyu-bg-loop.mp4
 *   GET /dafeiyu-memory/assets/bg/dafeiyu-bg-poster.jpg
 */
export { apply, Config, inject, name } from './lib/memory-backend.js'
