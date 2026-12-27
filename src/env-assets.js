/**
 * 视频背景与首帧封面静态地址解析（0.3.0）。
 * 优先走宿主静态路由（离线秒开、无 base64 体积膨胀），并保留多级 fallback，
 * 使独立插件、dafeiyu-memory 内嵌模式与本地 preview.html 都能直接加载。
 */

function mountPrefix() {
  if (typeof document === 'undefined' || !document.baseURI) return ''
  try {
    const u = new URL(document.baseURI)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return ''
    const p = u.pathname.replace(/\/[^/]*\.html?$/i, '').replace(/\/+$/, '')
    return p
  } catch {
    return ''
  }
}

function isStandalonePreview() {
  if (typeof window === 'undefined') return false
  const href = String(window.location && window.location.href || '')
  return /preview\.html(?:[?#]|$)/i.test(href) || window.location.protocol === 'file:'
}

export function getBgMediaCandidates() {
  const prefix = mountPrefix()
  if (isStandalonePreview()) {
    return {
      video: ['./assets/bg/dafeiyu-bg-loop.mp4'],
      poster: ['./assets/bg/dafeiyu-bg-poster.jpg'],
    }
  }
  return {
    video: [
      prefix + '/dafeiyu-memory/assets/bg/dafeiyu-bg-loop.mp4',
      prefix + '/dafeiyu-memory/assets/bg/dafeiyu-bg-loop.mp4',
      './assets/bg/dafeiyu-bg-loop.mp4',
    ],
    poster: [
      prefix + '/dafeiyu-memory/assets/bg/dafeiyu-bg-poster.jpg',
      prefix + '/dafeiyu-memory/assets/bg/dafeiyu-bg-poster.jpg',
      './assets/bg/dafeiyu-bg-poster.jpg',
    ],
  }
}
