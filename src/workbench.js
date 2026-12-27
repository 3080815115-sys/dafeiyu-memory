/**
 * 大肥鱼 · 记忆星海工作台（0.5.7）。
 * - v5 2K 全程闭眼呼吸视频背景全屏铺底
 * - 全部记忆一一映射为绕大肥鱼竖直中轴（Y 轴）3D 公转的发光星粒，辅以极细弱背景尘雾
 * - 默认只给少数前景星粒显示极简白字；悬停减速点亮并浮出标题；点击在暗空侧弹出详情卡
 * - 右侧可拉开的深蓝星海半透明毛玻璃「工作看板」：每日整理状态、五层脉络、来源筛选、记忆清单，与星海双向联动
 */
import { LAYERS, LAYER_ORDER, SOURCES, SOURCE_ORDER } from './layer-names.js'
import { getBgMediaCandidates } from './env-assets.js'
import { EMPTY_MEMORY_FEED, fetchMemoryFeed } from './host-data.js'
import { SAC_COUNT, assignSacs, loadSacRecord, saveSacRecord, hashString } from './sacs.js'
import {
  SEA_CONFIG,
  CAMERA_CONFIG,
  DUST_PALETTE,
  createSeaDust,
  createArmMist,
  getSeaGeometry,
  projectOrbitPoint,
  getCharacterOcclusion,
  mapMemoriesToOrbit,
  pickDefaultLabels,
  orbitAngleToBringFront,
  clampCameraPan,
  worldToScreen,
  screenToWorld,
  stepCriticalSpring,
  decayOrbitVelocity,
  dragPixelsToOrbitDelta,
  BASE_ORBIT_SPEED,
  FOCUS_ORBIT_FACTOR,
  projectParticle,
  targetSpreadFromDrag,
  leftDragResistance,
  bloomedOrbit,
} from './galaxy.js'

const DRAWER_WIDTH = 376

function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text != null) node.textContent = text
  return node
}

function createGlowSprite(core, mid, edge, size = 32) {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const g = c.getContext('2d')
  const half = size / 2
  const grad = g.createRadialGradient(half, half, 0, half, half, half)
  grad.addColorStop(0, core)
  grad.addColorStop(0.22, mid)
  grad.addColorStop(0.6, edge)
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, size, size)
  return c
}

function hexToRgba(hex, alpha) {
  const clean = String(hex || '#9ec5ff').replace('#', '')
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16)
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`
}

function wrapAngle(a) {
  let x = a
  while (x > Math.PI) x -= Math.PI * 2
  while (x < -Math.PI) x += Math.PI * 2
  return x
}

export function mountWorkbench(host) {
  const root = el('div', 'dfyk-root')
  host.innerHTML = ''
  host.appendChild(root)

  const state = {
    feed: EMPTY_MEMORY_FEED,
    sacAssignment: {},
    sacOverflow: [],
    occupiedSacs: new Set(),
    activeSource: 'all',
    activeLayer: 'all',
    selectedId: null,
    hoveredId: null,
    drawerOpen: false,
    orbitAngle: 0.2,
    speedFactor: 1,
    focusTarget: null,
    stars: [],
    projected: [],
    orbitVelocity: BASE_ORBIT_SPEED,
    paused: false,
    spread: 0,
    spreadVel: 0,
    targetSpread: 0,
    followId: null,
    camera: {
      scale: 1,
      panX: 0,
      panY: 0,
      vScale: 0,
      vPanX: 0,
      vPanY: 0,
      targetScale: 1,
      targetPanX: 0,
      targetPanY: 0,
    },
  }

  // 1. 统一 GPU 合成舞台：背景视频与 3D 银河画布共用同一 transform
  const stage = el('div', 'dfyk-stage')
  const bgLayer = el('div', 'dfyk-bg-layer')
  const media = getBgMediaCandidates()
  const posterFallback = el('img', 'dfyk-bg-poster-fallback')
  posterFallback.alt = ''
  let posterIdx = 0
  posterFallback.src = media.poster[posterIdx]
  posterFallback.addEventListener('error', () => {
    posterIdx += 1
    if (posterIdx < media.poster.length) posterFallback.src = media.poster[posterIdx]
  })
  const video = el('video', 'dfyk-bg-video')
  video.autoplay = true
  video.loop = true
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.setAttribute('autoplay', '')
  video.setAttribute('loop', '')
  video.setAttribute('muted', '')
  video.setAttribute('playsinline', '')
  video.poster = media.poster[0]
  let videoIdx = 0
  video.src = media.video[videoIdx]
  video.addEventListener('error', () => {
    videoIdx += 1
    if (videoIdx < media.video.length) {
      video.src = media.video[videoIdx]
      video.load()
    }
  })
  video.addEventListener('canplay', () => {
    const p = video.play()
    if (p && typeof p.catch === 'function') p.catch(() => {})
  })
  bgLayer.appendChild(posterFallback)
  bgLayer.appendChild(video)
  stage.appendChild(bgLayer)

  // 2. 星海画布（与背景同处合成舞台，按世界坐标绘制）
  const canvas = document.createElement('canvas')
  canvas.className = 'dfyk-sea-canvas'
  const ctx2d = canvas.getContext('2d')
  stage.appendChild(canvas)
  root.appendChild(stage)
  root.appendChild(el('div', 'dfyk-bg-edge-glow'))

  const labelsLayer = el('div', 'dfyk-labels-layer')
  root.appendChild(labelsLayer)

  // 3. 左上角极简标题
  const title = el('div', 'dfyk-title')
  const titleMain = el('span', 'dfyk-title-main', '大肥鱼 · 记忆星海')
  const titleCount = el('span', 'dfyk-title-count', '')
  const titleMode = el('span', 'dfyk-title-mode', '')
  title.appendChild(titleMain)
  title.appendChild(titleCount)
  title.appendChild(titleMode)
  root.appendChild(title)

  // 4. 右侧拉手
  const handle = el('button', 'dfyk-drawer-handle')
  handle.type = 'button'
  handle.setAttribute('aria-label', '打开工作看板')
  handle.innerHTML = '<svg class="dfyk-handle-icon" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.6" fill="none" stroke="rgba(170,220,255,0.8)" stroke-width="0.8"/><ellipse cx="6" cy="6" rx="2" ry="4.6" fill="none" stroke="rgba(170,220,255,0.45)" stroke-width="0.6"/><circle cx="6" cy="1.4" r="0.9" fill="#eaf6ff"/></svg>'
  handle.appendChild(el('span', 'dfyk-handle-text', '工作看板'))
  root.appendChild(handle)

  // 5. 工作看板抽屉
  const drawer = el('aside', 'dfyk-drawer')
  drawer.setAttribute('aria-label', '记忆工作看板')
  // 工作看板外观已锁定：侧面拉开、半透明，与现版一致。里面的内容是参考结构，
  // 并留出接口，让用户自己的 DSH 按他们自己的记忆系统提供看板内容。
  drawer.dataset.workboard = 'reference'
  drawer.dataset.workboardStatus = 'appearance-locked-content-reference'
  const workboardReferenceNodes = []
  const workboardSlot = el('div', 'dfyk-workboard-user-slot')
  workboardSlot.hidden = true
  const drawerHead = el('div', 'dfyk-drawer-head')
  drawerHead.appendChild(el('div', 'dfyk-drawer-title', '记忆工作看板'))
  const maint = el('div', 'dfyk-maint')
  const maintDot = el('span', 'dfyk-maint-dot')
  const maintText = el('span', '', '')
  maint.appendChild(maintDot)
  maint.appendChild(maintText)
  drawerHead.appendChild(maint)
  const drawerClose = el('button', 'dfyk-drawer-close', '›')
  drawerClose.type = 'button'
  drawerClose.setAttribute('aria-label', '收起工作看板')
  drawerHead.appendChild(drawerClose)
  drawer.appendChild(drawerHead)

  drawer.appendChild(el('div', 'dfyk-section-label', '五层记忆脉络'))
  const layerList = el('div', 'dfyk-layer-list')
  drawer.appendChild(layerList)

  const srcLabel = el('div', 'dfyk-section-label', '记忆来源')
  srcLabel.style.marginTop = '12px'
  drawer.appendChild(srcLabel)
  const sourceRow = el('div', 'dfyk-source-row')
  drawer.appendChild(sourceRow)

  const listHead = el('div', 'dfyk-list-head')
  const listLabel = el('div', 'dfyk-section-label', '记忆清单')
  const listCount = el('div', 'dfyk-section-label', '')
  listHead.appendChild(listLabel)
  listHead.appendChild(listCount)
  drawer.appendChild(listHead)
  const memList = el('div', 'dfyk-mem-list')
  drawer.appendChild(memList)
  drawer.appendChild(workboardSlot)
  root.appendChild(drawer)

  function workboardProvider() {
    const p = typeof window !== 'undefined' ? window.__DFY_WORKBOARD_PROVIDER__ : null
    return p && typeof p.render === 'function' ? p : null
  }

  function applyWorkboardProvider() {
    const provider = workboardProvider()
    if (!workboardReferenceNodes.length) {
      for (const node of Array.from(drawer.children)) {
        if (node !== drawerHead && node !== workboardSlot) workboardReferenceNodes.push(node)
      }
    }
    if (!provider) {
      drawer.dataset.workboard = 'reference'
      workboardSlot.hidden = true
      for (const node of workboardReferenceNodes) node.hidden = false
      return
    }
    drawer.dataset.workboard = 'user'
    for (const node of workboardReferenceNodes) node.hidden = true
    workboardSlot.hidden = false
    try {
      provider.render(workboardSlot, {
        items: state.feed.items.slice(),
        meta: state.feed.meta,
        focusMemory: (id) => focusMemoryEvent(id, { bringFront: true }),
      })
    } catch (err) {
      console.warn('[dafeiyu-memory] 用户工作看板渲染失败，保留参考看板', err)
      drawer.dataset.workboard = 'reference'
      workboardSlot.hidden = true
      for (const node of workboardReferenceNodes) node.hidden = false
    }
  }

  // 6. 局部放大态「还原全貌」毛玻璃按钮
  const resetZoomBtn = el('button', 'dfyk-reset-zoom')
  resetZoomBtn.type = 'button'
  resetZoomBtn.setAttribute('aria-label', '还原全貌')
  resetZoomBtn.appendChild(el('span', 'dfyk-reset-zoom-dot'))
  const resetZoomText = el('span', 'dfyk-reset-zoom-text', '还原全貌')
  resetZoomBtn.appendChild(resetZoomText)
  resetZoomBtn.addEventListener('click', (ev) => {
    ev.stopPropagation()
    restoreOverview()
  })
  root.appendChild(resetZoomBtn)

  // 7. 详情卡
  const detailCard = el('aside', 'dfyk-detail-card side-right')
  detailCard.setAttribute('aria-live', 'polite')
  root.appendChild(detailCard)

  const dust = createSeaDust(SEA_CONFIG.dustCount)
  const mist = createArmMist(SEA_CONFIG.mistCount)
  const dustSprites = DUST_PALETTE.map((p) => createGlowSprite(p.core, p.mid, p.edge, 20))
  const mistSprites = DUST_PALETTE.map((p) => createGlowSprite(p.core, p.mid, p.edge, 64))
  const whiteSprite = createGlowSprite('#ffffff', 'rgba(255,255,255,0.9)', 'rgba(220,242,255,0)', 32)
  const layerSprites = {}
  for (const id of LAYER_ORDER) {
    const col = LAYERS[id].color
    layerSprites[id] = createGlowSprite('#ffffff', hexToRgba(col, 0.62), hexToRgba(col, 0), 48)
  }

  let viewportW = root.clientWidth || 1440
  let viewportH = root.clientHeight || 900
  let geom = getSeaGeometry(viewportW, viewportH)

  function isZoomed() {
    const cam = state.camera
    return cam.scale > CAMERA_CONFIG.zoomedThreshold || cam.targetScale > CAMERA_CONFIG.zoomedThreshold
  }

  let rootLeft = 0
  let rootTop = 0
  let lastStageTransform = ''
  let lastResetRight = null
  let lastResetText = ''
  let focusSide = null

  function cacheRootRect() {
    const rect = root.getBoundingClientRect()
    rootLeft = rect.left
    rootTop = rect.top
  }

  function pointerScreen(clientX, clientY) {
    return { x: clientX - rootLeft, y: clientY - rootTop }
  }

  function applyCameraTransform() {
    const cam = state.camera
    const clamped = clampCameraPan(cam.scale, cam.panX, cam.panY, viewportW, viewportH)
    cam.scale = clamped.scale
    cam.panX = clamped.panX
    cam.panY = clamped.panY
    const next = (cam.scale <= 1.0005 && Math.abs(cam.panX) < 0.05 && Math.abs(cam.panY) < 0.05)
      ? 'translate3d(0px, 0px, 0) scale(1)'
      : 'translate3d(' + cam.panX.toFixed(3) + 'px, ' + cam.panY.toFixed(3) + 'px, 0) scale(' + cam.scale.toFixed(5) + ')'
    if (next !== lastStageTransform) {
      stage.style.transform = next
      lastStageTransform = next
    }
    const zoomed = isZoomed()
    canvas.classList.toggle('is-zoomed', zoomed)
    resetZoomBtn.classList.toggle('is-visible', zoomed)
    const right = state.drawerOpen ? drawerWidthPx() + 22 + 'px' : ''
    if (right !== lastResetRight) {
      resetZoomBtn.style.right = right
      lastResetRight = right
    }
    if (zoomed) {
      const displayScale = Math.max(cam.scale, cam.targetScale)
      const text = displayScale.toFixed(1) + '× · 还原全貌'
      if (text !== lastResetText) {
        resetZoomText.textContent = text
        lastResetText = text
      }
    }
  }

  function detailSideForStar(starScreenX) {
    if (state.drawerOpen) return 'left'
    return starScreenX < viewportW * 0.5 ? 'right' : 'left'
  }

  function focusAnchor(side) {
    const usableW = state.drawerOpen ? viewportW - drawerWidthPx() : viewportW
    const x = side === 'right' ? usableW * 0.36 : usableW * 0.64
    return { x, y: viewportH * 0.50 }
  }

  function worldOfStar(id) {
    const star = state.stars.find((s) => s.item.id === id)
    if (!star) return null
    const pt = projectOrbitPoint(star.radius, star.theta0 - state.orbitAngle, star.height, geom)
    return { wx: pt.sx, wy: pt.sy, depth: pt.depth }
  }

  function updateFollowTarget() {
    const cam = state.camera
    if (!state.followId || cam.targetScale <= CAMERA_CONFIG.zoomedThreshold) return
    const wp = worldOfStar(state.followId)
    if (!wp) return
    const side = focusSide || 'right'
    const anchor = focusAnchor(side)
    const rawPanX = anchor.x - wp.wx * cam.targetScale
    const rawPanY = anchor.y - wp.wy * cam.targetScale
    const clamped = clampCameraPan(cam.targetScale, rawPanX, rawPanY, viewportW, viewportH)
    cam.targetPanX = clamped.panX
    cam.targetPanY = clamped.panY
  }

  function focusMemoryEvent(id, opts = {}) {
    if (!id) return
    state.selectedId = id
    state.followId = id
    state.focusTarget = null
    if (opts.bringFront) {
      const star = state.stars.find((s) => s.item.id === id)
      if (star) {
        const proj = projectOrbitPoint(star.radius, star.theta0 - state.orbitAngle, star.height, geom)
        if (proj.depth < 0.15) state.focusTarget = orbitAngleToBringFront(star.theta0)
      }
    }
    const cam = state.camera
    const wp = worldOfStar(id)
    const current = wp ? worldToScreen(wp.wx, wp.wy, cam) : { sx: viewportW * 0.5 }
    focusSide = detailSideForStar(current.sx)
    cam.targetScale = Math.min(CAMERA_CONFIG.maxScale, Math.max(cam.targetScale, CAMERA_CONFIG.clickZoomScale))
    updateFollowTarget()
    renderDetailCard()
    renderDrawer()
  }

  function zoomAtCursor(cursorX, cursorY, nextScale) {
    const cam = state.camera
    if (!isZoomed() && cam.targetScale <= CAMERA_CONFIG.zoomedThreshold) return
    const clampedScale = Math.max(CAMERA_CONFIG.minScale, Math.min(CAMERA_CONFIG.maxScale, nextScale))
    if (clampedScale < 1.02) {
      restoreOverview()
      return
    }
    state.followId = null
    const wpt = screenToWorld(cursorX, cursorY, cam)
    const rawPanX = cursorX - wpt.wx * clampedScale
    const rawPanY = cursorY - wpt.wy * clampedScale
    const clamped = clampCameraPan(clampedScale, rawPanX, rawPanY, viewportW, viewportH)
    cam.targetScale = clamped.scale
    cam.targetPanX = clamped.panX
    cam.targetPanY = clamped.panY
  }

  function resetZoom(immediate = false) {
    const cam = state.camera
    state.followId = null
    focusSide = null
    cam.targetScale = 1
    cam.targetPanX = 0
    cam.targetPanY = 0
    if (immediate) {
      cam.scale = 1
      cam.panX = 0
      cam.panY = 0
      cam.vScale = 0
      cam.vPanX = 0
      cam.vPanY = 0
    }
  }

  function restoreOverview(immediate = false) {
    if (state.selectedId) {
      state.selectedId = null
      renderDetailCard()
      renderDrawer()
    }
    resetZoom(immediate)
  }

  function resizeCanvas() {
    viewportW = Math.max(320, root.clientWidth || 1440)
    viewportH = Math.max(320, root.clientHeight || 900)
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(viewportW * dpr)
    canvas.height = Math.round(viewportH * dpr)
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0)
    cacheRootRect()
    geom = getSeaGeometry(viewportW, viewportH)
    const tc = clampCameraPan(state.camera.targetScale, state.camera.targetPanX, state.camera.targetPanY, viewportW, viewportH)
    state.camera.targetScale = tc.scale
    state.camera.targetPanX = tc.panX
    state.camera.targetPanY = tc.panY
    applyCameraTransform()
  }

  const labelDom = new Map()

  function isMatched(item) {
    if (state.activeSource !== 'all' && item.source !== state.activeSource) return false
    if (state.activeLayer !== 'all' && item.layer !== state.activeLayer) return false
    return true
  }

  function hasFilter() {
    return state.activeSource !== 'all' || state.activeLayer !== 'all'
  }

  // 空囊规则：每条记忆事件占掉一个空囊（一颗星尘小星点），在那颗星尘原来的位置画成记忆事件星粒。
  // 空囊全部占满后，多出来的事件才作为额外星点加入。
  function rebuildStars() {
    const items = Array.isArray(state.feed.items) ? state.feed.items : []
    const previous = Object.assign({}, loadSacRecord(), state.sacAssignment || {})
    const { assignment, overflow, occupied } = assignSacs(items, previous, Math.min(SAC_COUNT, dust.length))
    state.sacAssignment = assignment
    state.sacOverflow = overflow
    state.occupiedSacs = occupied
    saveSacRecord(assignment)
    const byId = new Map(items.map((it) => [String(it.id), it]))
    const stars = []
    for (const [id, slot] of Object.entries(assignment)) {
      const item = byId.get(id)
      const d = dust[slot]
      if (!item || !d) continue
      const heat = Number(item.heat) || 0.5
      stars.push({
        item,
        sacIndex: slot,
        radius: d.radius,
        theta0: d.theta0,
        height: d.height,
        arm: d.arm,
        bloomRadial: d.bloomRadial,
        bloomLiftY: d.bloomLiftY,
        bloomAngleOffset: d.bloomAngleOffset,
        tint: 1,
        size: 2.2 + heat * 1.6 + (item.layer === 'archive' ? -0.3 : 0),
        pulsePhase: (hashString(id) % 6283) / 1000,
      })
    }
    if (overflow.length) {
      const extra = mapMemoriesToOrbit(overflow.map((id) => byId.get(id)).filter(Boolean))
      for (const st of extra) stars.push(Object.assign(st, { sacIndex: null, overflow: true }))
    }
    state.stars = stars
    labelsLayer.innerHTML = ''
    labelDom.clear()
    for (const star of state.stars) {
      const item = star.item
      const layerDef = LAYERS[item.layer] || LAYERS.edge
      const btn = el('button', 'dfyk-star-label is-hidden')
      btn.type = 'button'
      btn.dataset.id = item.id
      btn.style.setProperty('--dfyk-layer-glow', layerDef.glow)
      if (item.shortDate) btn.appendChild(el('span', 'dfyk-star-label-date', item.shortDate))
      const t = item.title.length > 12 ? item.title.slice(0, 11) + '…' : item.title
      btn.appendChild(el('span', 'dfyk-star-label-text', t))
      btn.addEventListener('mouseenter', () => { state.hoveredId = item.id })
      btn.addEventListener('mouseleave', () => { if (state.hoveredId === item.id) state.hoveredId = null })
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation()
        if (suppressNextClick) {
          suppressNextClick = false
          return
        }
        focusMemoryEvent(item.id)
      })
      labelsLayer.appendChild(btn)
      labelDom.set(item.id, btn)
    }
  }

  function drawerWidthPx() {
    return Math.min(DRAWER_WIDTH, viewportW * 0.3)
  }

  function renderDetailCard() {
    if (!state.selectedId) {
      detailCard.classList.remove('is-open')
      return
    }
    const star = state.stars.find((s) => s.item.id === state.selectedId)
    if (!star) {
      state.selectedId = null
      detailCard.classList.remove('is-open')
      return
    }
    const item = star.item
    const proj = state.projected.find((p) => p.star.item.id === item.id)
    const onLeft = proj ? proj.sx < viewportW * 0.5 : true
    // 抽屉打开时详情卡固定在左侧暗空，避免与抽屉重叠
    const side = focusSide || (state.drawerOpen ? 'left' : (onLeft ? 'right' : 'left'))
    detailCard.classList.toggle('side-right', side === 'right')
    detailCard.classList.toggle('side-left', side === 'left')
    detailCard.style.right = side === 'right' && state.drawerOpen ? drawerWidthPx() + 22 + 'px' : ''
    detailCard.classList.add('is-open')
    detailCard.innerHTML = ''

    const layerDef = LAYERS[item.layer] || LAYERS.edge
    const srcDef = SOURCES[item.source] || SOURCES.qq

    const head = el('div', 'dfyk-detail-head')
    const badges = el('div', 'dfyk-detail-badges')
    const lb = el('span', 'dfyk-badge')
    const ld = el('span', 'dfyk-pill-dot')
    ld.style.background = layerDef.color
    ld.style.boxShadow = '0 0 6px ' + layerDef.color
    lb.appendChild(ld)
    lb.appendChild(el('span', '', layerDef.label))
    badges.appendChild(lb)
    const sb = el('span', 'dfyk-badge')
    const sd = el('span', 'dfyk-pill-dot')
    sd.style.background = srcDef.color
    sb.appendChild(sd)
    sb.appendChild(el('span', '', item.sourceSub && item.sourceSub !== srcDef.short ? srcDef.short + ' · ' + item.sourceSub : srcDef.short))
    badges.appendChild(sb)
    const closeBtn = el('button', 'dfyk-close-btn', '×')
    closeBtn.type = 'button'
    closeBtn.setAttribute('aria-label', '关闭详情')
    closeBtn.addEventListener('click', (ev) => {
      ev.stopPropagation()
      selectMemory(null)
    })
    head.appendChild(badges)
    head.appendChild(closeBtn)
    detailCard.appendChild(head)
    detailCard.appendChild(el('h3', 'dfyk-detail-title', item.title))
    detailCard.appendChild(el('p', 'dfyk-detail-body', item.text))

    const metrics = el('div', 'dfyk-detail-metrics')
    const mTime = el('div')
    mTime.appendChild(el('span', 'dfyk-metric-label', '记录时间'))
    mTime.appendChild(el('span', 'dfyk-metric-val', item.updatedAtDisplay))
    metrics.appendChild(mTime)
    const mHeat = el('div')
    mHeat.appendChild(el('span', 'dfyk-metric-label', '记忆热度'))
    const track = el('div', 'dfyk-heat-track')
    const bar = el('div', 'dfyk-heat-bar')
    const fill = el('div', 'dfyk-heat-fill')
    fill.style.width = Math.round(item.heat * 100) + '%'
    bar.appendChild(fill)
    track.appendChild(bar)
    track.appendChild(el('span', 'dfyk-metric-val', Math.round(item.heat * 100) + '%'))
    mHeat.appendChild(track)
    metrics.appendChild(mHeat)
    const mStatus = el('div')
    mStatus.appendChild(el('span', 'dfyk-metric-label', '保存状态'))
    mStatus.appendChild(el('span', 'dfyk-metric-val', item.status))
    metrics.appendChild(mStatus)
    const mSource = el('div')
    mSource.appendChild(el('span', 'dfyk-metric-label', '记忆来源'))
    mSource.appendChild(el('span', 'dfyk-metric-val', srcDef.label))
    metrics.appendChild(mSource)
    detailCard.appendChild(metrics)
    if (item.tags && item.tags.length) {
      const tags = el('div', 'dfyk-detail-tags')
      for (const t of item.tags) tags.appendChild(el('span', 'dfyk-tag', '#' + t))
      detailCard.appendChild(tags)
    }
  }

  function selectMemory(id, opts = {}) {
    state.selectedId = id || null
    if (state.selectedId && opts.bringFront) {
      const star = state.stars.find((s) => s.item.id === state.selectedId)
      if (star) {
        const proj = projectOrbitPoint(star.radius, star.theta0 - state.orbitAngle, star.height, geom)
        if (proj.depth < 0.15) state.focusTarget = orbitAngleToBringFront(star.theta0)
      }
    }
    renderDetailCard()
    renderDrawer()
  }

  function setDrawer(open) {
    state.drawerOpen = Boolean(open)
    drawer.classList.toggle('is-open', state.drawerOpen)
    handle.classList.toggle('is-hidden', state.drawerOpen)
    applyCameraTransform()
    if (state.selectedId) renderDetailCard()
  }

  function renderTitle() {
    titleCount.textContent = state.feed.items.length + ' 条记忆'
    titleMode.textContent = state.feed.connected ? '' : '离线预览'
  }

  function renderDrawer() {
    const items = state.feed.items
    const meta = state.feed.meta || {}
    maintDot.className = 'dfyk-maint-dot' + (meta.state === 'stale' ? ' is-stale' : meta.state === 'standby' ? ' is-standby' : '')
    maintText.textContent = (meta.label || '每日整理') + ' ' + (meta.lastDecayShort || '')
    maint.title = meta.lastDecayFull || ''
    if (workboardProvider()) {
      applyWorkboardProvider()
      return
    }
    applyWorkboardProvider()

    layerList.innerHTML = ''
    const layerRows = [{ id: 'all', short: '全部', summary: '五层记忆的完整星海', color: '#cfe6ff' }].concat(
      LAYER_ORDER.map((id) => LAYERS[id])
    )
    for (const def of layerRows) {
      const count = items.filter((it) => {
        if (state.activeSource !== 'all' && it.source !== state.activeSource) return false
        return def.id === 'all' || it.layer === def.id
      }).length
      const row = el('button', 'dfyk-layer-row' + (state.activeLayer === def.id ? ' is-active' : ''))
      row.type = 'button'
      row.dataset.layer = def.id
      const dot = el('span', 'dfyk-layer-dot')
      dot.style.background = def.color
      dot.style.boxShadow = '0 0 7px ' + def.color
      row.appendChild(dot)
      row.appendChild(el('span', 'dfyk-layer-name', def.short))
      row.appendChild(el('span', 'dfyk-layer-desc', def.summary))
      row.appendChild(el('span', 'dfyk-layer-count', String(count)))
      row.addEventListener('click', (ev) => {
        ev.stopPropagation()
        state.activeLayer = def.id !== 'all' && state.activeLayer === def.id ? 'all' : def.id
        dropSelectionIfFiltered()
        renderDrawer()
      })
      layerList.appendChild(row)
    }

    sourceRow.innerHTML = ''
    for (const srcId of SOURCE_ORDER) {
      const def = SOURCES[srcId]
      const count = items.filter((it) => {
        if (state.activeLayer !== 'all' && it.layer !== state.activeLayer) return false
        return srcId === 'all' || it.source === srcId
      }).length
      const chip = el('button', 'dfyk-source-chip' + (state.activeSource === srcId ? ' is-active' : ''))
      chip.type = 'button'
      chip.dataset.source = srcId
      chip.title = def.desc
      chip.appendChild(el('span', '', def.short))
      chip.appendChild(el('span', 'dfyk-chip-count', String(count)))
      chip.addEventListener('click', (ev) => {
        ev.stopPropagation()
        state.activeSource = srcId
        dropSelectionIfFiltered()
        renderDrawer()
      })
      sourceRow.appendChild(chip)
    }

    const matched = items
      .filter(isMatched)
      .slice()
      .sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0))
    listCount.textContent = matched.length + ' 条'
    memList.innerHTML = ''
    if (!matched.length) {
      memList.appendChild(el('div', 'dfyk-list-empty', '当前筛选下暂无记忆'))
      return
    }
    for (const item of matched) {
      const layerDef = LAYERS[item.layer] || LAYERS.edge
      const srcDef = SOURCES[item.source] || SOURCES.qq
      const row = el('button', 'dfyk-mem-item' + (state.selectedId === item.id ? ' is-selected' : ''))
      row.type = 'button'
      row.dataset.id = item.id
      const dot = el('span', 'dfyk-mem-dot')
      dot.style.background = layerDef.color
      dot.style.boxShadow = '0 0 6px ' + layerDef.color
      row.appendChild(dot)
      const body = el('div')
      const top = el('div', 'dfyk-mem-top')
      top.appendChild(el('span', 'dfyk-mem-date', item.shortDate || ''))
      top.appendChild(el('span', 'dfyk-mem-title', item.title))
      top.appendChild(el('span', 'dfyk-mem-src', srcDef.short))
      body.appendChild(top)
      body.appendChild(el('div', 'dfyk-mem-sum', item.text))
      row.appendChild(body)
      row.addEventListener('click', (ev) => {
        ev.stopPropagation()
        focusMemoryEvent(item.id, { bringFront: true })
      })
      memList.appendChild(row)
    }
  }

  function dropSelectionIfFiltered() {
    if (!state.selectedId) return
    const item = state.feed.items.find((it) => it.id === state.selectedId)
    if (!item || !isMatched(item)) selectMemory(null)
  }

  function renderFrame(timeSec) {
    applyCameraTransform()
    ctx2d.clearRect(0, 0, viewportW, viewportH)
    ctx2d.globalCompositeOperation = 'lighter'
    const invW = 1 / viewportW
    const invH = 1 / viewportH
    const orbit = state.orbitAngle
    const cam = state.camera
    // 画布在合成舞台内按世界坐标绘制；尺寸除以 scale，使放大后的屏幕观感与 v0.5.5 一致
    const invCam = 1 / Math.max(1, cam.scale)
    const dustScale = Math.pow(cam.scale, 0.52) * invCam
    const starZoomScale = Math.pow(cam.scale, 0.42) * invCam

    // 旋臂星雾（细窄柔光，托起旋臂骨架）
    for (let i = 0; i < mist.length; i++) {
      const m = mist[i]
      const p = projectParticle(m, orbit, geom, state.spread)
      const sz = m.radiusPx * 2 * p.persp * dustScale
      if (p.sx < -sz - 40 || p.sx > viewportW + sz + 40 || p.sy < -sz - 40 || p.sy > viewportH + sz + 40) continue
      const occ = getCharacterOcclusion(p.sx * invW, p.sy * invH, p.depth)
      if (occ < 0.03) continue
      const a = m.alpha * 1.5 * occ * (0.55 + p.frontness * 0.6)
      if (a < 0.004) continue
      ctx2d.globalAlpha = a
      ctx2d.drawImage(mistSprites[m.tint], p.sx - sz / 2, p.sy - sz / 2, sz, sz)
    }

    // 5,500 颗颗粒银河星尘（加色混合，前景更亮更锐利）
    for (let i = 0; i < dust.length; i++) {
      if (state.occupiedSacs.has(i)) continue // 已被记忆事件占掉的空囊，改画成事件星粒
      const d = dust[i]
      const p = projectParticle(d, orbit, geom, state.spread)
      if (p.sx < -12 || p.sx > viewportW + 12 || p.sy < -12 || p.sy > viewportH + 12) continue
      const occ = getCharacterOcclusion(p.sx * invW, p.sy * invH, p.depth)
      if (occ < 0.03) continue
      const tw = 0.82 + 0.18 * Math.sin(timeSec * d.twSpeed + d.twPhase)
      const depthA = 0.42 + p.frontness * 0.72
      const a = d.baseAlpha * occ * depthA * tw
      if (a < 0.012) continue
      const boost = d.spriteIdx === 0 ? 1.12 : 1
      const sz = d.size * (3.4 + p.frontness * 1.8) * p.persp * dustScale
      ctx2d.globalAlpha = Math.min(1, a * 1.35 * boost)
      ctx2d.drawImage(dustSprites[d.spriteIdx], p.sx - sz / 2, p.sy - sz / 2, sz, sz)
      // 锐利亮核：让每颗星尘在明亮背景上仍是清晰颗粒
      const cr = d.size * (0.42 + p.frontness * 0.22) * p.persp * dustScale
      ctx2d.globalAlpha = Math.min(1, a * 1.25)
      ctx2d.fillStyle = d.spriteIdx === 2 ? '#d8f1ff' : '#ffffff'
      ctx2d.beginPath()
      ctx2d.arc(p.sx, p.sy, cr, 0, Math.PI * 2)
      ctx2d.fill()
    }

    // 记忆星粒投影（同时保留世界坐标 wx/wy 与缩放后屏幕坐标 sx/sy）
    const projected = []
    for (const star of state.stars) {
      const p = projectParticle(star, orbit, geom, state.spread)
      const occ = getCharacterOcclusion(p.sx * invW, p.sy * invH, p.depth)
      const sc = worldToScreen(p.sx, p.sy, cam)
      const matched = isMatched(star.item)
      const onScreen = sc.sx > -20 && sc.sx < viewportW + 20 && sc.sy > -20 && sc.sy < viewportH + 20
      projected.push({ star, ...p, wx: p.sx, wy: p.sy, sx: sc.sx, sy: sc.sy, occ, matched, visible: matched && onScreen && occ > 0.18 })
    }
    state.projected = projected

    const filtered = hasFilter()
    const order = projected.slice().sort((a, b) => a.depth - b.depth)
    // 5,500 个空囊全部占满时，已占掉的空囊仍按原来的星尘小星点来画，整片星海不变亮。
    // 占满之后多出来的事件仍画成新的星点。悬停或点中的那一条仍按事件星高亮，方便查看。
    const sacsFull = dust.length > 0 && state.occupiedSacs.size >= dust.length
    for (const p of order) {
      const star = p.star
      const item = star.item
      const hovered = item.id === state.hoveredId
      const selected = item.id === state.selectedId
      const focused = hovered || selected
      if (sacsFull && !star.overflow && star.sacIndex != null && !focused) {
        const d = dust[star.sacIndex]
        if (d) {
          const dp = projectParticle(d, orbit, geom, state.spread)
          if (!(dp.sx < -12 || dp.sx > viewportW + 12 || dp.sy < -12 || dp.sy > viewportH + 12)) {
            const docc = getCharacterOcclusion(dp.sx * invW, dp.sy * invH, dp.depth)
            if (docc >= 0.03) {
              const tw = 0.82 + 0.18 * Math.sin(timeSec * d.twSpeed + d.twPhase)
              const depthA = 0.42 + dp.frontness * 0.72
              const a = d.baseAlpha * docc * depthA * tw
              if (a >= 0.012) {
                const boost = d.spriteIdx === 0 ? 1.12 : 1
                const sz = d.size * (3.4 + dp.frontness * 1.8) * dp.persp * dustScale
                ctx2d.globalAlpha = Math.min(1, a * 1.35 * boost)
                ctx2d.drawImage(dustSprites[d.spriteIdx], dp.sx - sz / 2, dp.sy - sz / 2, sz, sz)
                const cr = d.size * (0.42 + dp.frontness * 0.22) * dp.persp * dustScale
                ctx2d.globalAlpha = Math.min(1, a * 1.25)
                ctx2d.fillStyle = d.spriteIdx === 2 ? '#d8f1ff' : '#ffffff'
                ctx2d.beginPath()
                ctx2d.arc(dp.sx, dp.sy, cr, 0, Math.PI * 2)
                ctx2d.fill()
              }
            }
          }
        }
        continue
      }
      const front = p.frontness
      const sizeScale = (0.74 + front * 0.5) * p.persp * starZoomScale
      const depthAlpha = 0.46 + front * 0.54
      let alpha = depthAlpha * p.occ
      if (!p.matched) alpha *= filtered ? 0.2 : 1
      if (focused) alpha = Math.max(alpha, 0.85)
      if (alpha < 0.02) continue

      const layerSprite = layerSprites[item.layer] || layerSprites.edge
      const core = star.size * sizeScale
      const halo = core * (focused ? 8.4 : 6.2)
      const pulse = 0.92 + 0.08 * Math.sin(timeSec * 1.6 + star.pulsePhase)

      ctx2d.globalAlpha = Math.min(1, alpha * 0.95 * pulse)
      ctx2d.drawImage(layerSprite, p.wx - halo / 2, p.wy - halo / 2, halo, halo)
      // 锐利核心：前景更实，后景更柔
      const coreSz = core * (focused ? 1.6 : 1) * 2.6
      ctx2d.globalAlpha = Math.min(1, alpha * (0.8 + front * 0.2))
      ctx2d.drawImage(whiteSprite, p.wx - coreSz / 2, p.wy - coreSz / 2, coreSz, coreSz)
      // 实心亮核，保证在底部亮星海上也颗颗可辨
      ctx2d.globalAlpha = Math.min(1, alpha)
      ctx2d.fillStyle = '#ffffff'
      ctx2d.beginPath()
      ctx2d.arc(p.wx, p.wy, Math.max(0.7, core * (focused ? 0.62 : 0.46)), 0, Math.PI * 2)
      ctx2d.fill()

      if (focused) {
        const col = (LAYERS[item.layer] && LAYERS[item.layer].color) || '#9edcff'
        ctx2d.save()
        ctx2d.strokeStyle = col
        ctx2d.globalAlpha = selected ? 0.9 : 0.7
        ctx2d.lineWidth = invCam
        ctx2d.beginPath()
        ctx2d.arc(p.wx, p.wy, (selected ? 13 : 11) * invCam, 0, Math.PI * 2)
        ctx2d.stroke()
        const len = (selected ? 20 : 16) * invCam
        const gh = ctx2d.createLinearGradient(p.wx - len, p.wy, p.wx + len, p.wy)
        gh.addColorStop(0, 'rgba(255,255,255,0)')
        gh.addColorStop(0.5, 'rgba(255,255,255,0.95)')
        gh.addColorStop(1, 'rgba(255,255,255,0)')
        ctx2d.strokeStyle = gh
        ctx2d.beginPath()
        ctx2d.moveTo(p.wx - len, p.wy)
        ctx2d.lineTo(p.wx + len, p.wy)
        ctx2d.stroke()
        const gv = ctx2d.createLinearGradient(p.wx, p.wy - len * 0.7, p.wx, p.wy + len * 0.7)
        gv.addColorStop(0, 'rgba(255,255,255,0)')
        gv.addColorStop(0.5, 'rgba(255,255,255,0.85)')
        gv.addColorStop(1, 'rgba(255,255,255,0)')
        ctx2d.strokeStyle = gv
        ctx2d.beginPath()
        ctx2d.moveTo(p.wx, p.wy - len * 0.7)
        ctx2d.lineTo(p.wx, p.wy + len * 0.7)
        ctx2d.stroke()
        ctx2d.restore()
      }
    }
    ctx2d.globalAlpha = 1
    ctx2d.globalCompositeOperation = 'source-over'

    // 标签（放大时自动放开局部前景短标题数量至 10–12 条）
    const rightInset = state.drawerOpen ? drawerWidthPx() + 12 : 44
    const maxLabels = cam.scale >= 1.45
      ? CAMERA_CONFIG.zoomedLabelCount
      : (cam.scale >= 1.25 ? 8 : (filtered ? 6 : SEA_CONFIG.defaultLabelCount))
    const defaults = pickDefaultLabels(projected, geom, {
      hoveredId: state.hoveredId,
      selectedId: state.selectedId,
      rightInset,
      maxLabels,
      camera: cam,
    })
    for (const p of projected) {
      const id = p.star.item.id
      const btn = labelDom.get(id)
      if (!btn) continue
      const forced = id === state.hoveredId || id === state.selectedId
      const info = defaults.get(id)
      if (!forced && !info) {
        btn.classList.add('is-hidden')
        continue
      }
      if (forced && !p.matched) {
        btn.classList.add('is-hidden')
        continue
      }
      btn.classList.remove('is-hidden')
      btn.classList.toggle('is-hovered', id === state.hoveredId)
      btn.classList.toggle('is-selected', id === state.selectedId)
      const centerSx = geom.cx * cam.scale + cam.panX
      const side = info ? info.side : (p.sx < centerSx ? 'left' : 'right')
      btn.style.opacity = forced ? '1' : info.opacity.toFixed(3)
      if (side === 'right') {
        btn.style.transform = `translate3d(${(p.sx + 9).toFixed(1)}px, ${(p.sy - 9).toFixed(1)}px, 0)`
      } else {
        btn.style.transform = `translate3d(${(p.sx - 9).toFixed(1)}px, ${(p.sy - 9).toFixed(1)}px, 0) translateX(-100%)`
      }
    }
  }

  function hitTest(clientX, clientY) {
    const pt = pointerScreen(clientX, clientY)
    const x = pt.x
    const y = pt.y
    const radius = SEA_CONFIG.hitRadiusPx * Math.max(1, Math.pow(state.camera.scale, 0.35))
    let best = null
    let bestScore = Infinity
    for (const p of state.projected) {
      if (!p.matched || p.occ < 0.12) continue
      const d = Math.hypot(p.sx - x, p.sy - y)
      if (d > radius) continue
      const score = d - p.frontness * 3
      if (score < bestScore) {
        bestScore = score
        best = p.star.item.id
      }
    }
    return best
  }

  let dragState = null
  let suppressNextClick = false

  root.addEventListener('mousedown', (ev) => {
    if (ev.button !== 0) return
    suppressNextClick = false
    const t = ev.target
    if (!(t === canvas || t === stage || (t && t.closest && t.closest('.dfyk-star-label')))) return
    if (t.closest && (t.closest('.dfyk-drawer') || t.closest('.dfyk-detail-card') || t.closest('.dfyk-reset-zoom') || t.closest('.dfyk-drawer-handle'))) return
    dragState = {
      startX: ev.clientX,
      startY: ev.clientY,
      lastX: ev.clientX,
      lastT: performance.now(),
      moved: false,
      velocity: 0,
    }
  })

  const onWindowMouseMove = (ev) => {
    if (!dragState) return
    const dxTotal = ev.clientX - dragState.startX
    const dyTotal = ev.clientY - dragState.startY
    if (!dragState.moved && Math.hypot(dxTotal, dyTotal) > 6) {
      dragState.moved = true
      canvas.classList.add('is-dragging')
      state.focusTarget = null
    }
    if (!dragState.moved) return
    const dx = ev.clientX - dragState.lastX
    const now = performance.now()
    const dt = Math.max(0.008, Math.min(0.05, (now - dragState.lastT) / 1000))
    dragState.totalDx = dxTotal
    const overview = !isZoomed()
    if (overview) {
      state.targetSpread = dxTotal > 6 ? targetSpreadFromDrag(dxTotal) : 0
      if (dxTotal < -6 && dx !== 0) {
        const leftAccum = Math.max(0, -dxTotal - 6)
        const resist = leftDragResistance(leftAccum)
        const dOrbit = dragPixelsToOrbitDelta(dx, geom.R) * resist
        state.orbitAngle += dOrbit
        const instant = dOrbit / dt
        dragState.velocity = dragState.velocity * 0.55 + instant * 0.45
        state.orbitVelocity = dragState.velocity
      }
    } else {
      const dOrbit = dragPixelsToOrbitDelta(dx, geom.R)
      state.orbitAngle += dOrbit
      const instant = dOrbit / dt
      dragState.velocity = dragState.velocity * 0.55 + instant * 0.45
      state.orbitVelocity = dragState.velocity
    }
    dragState.lastX = ev.clientX
    dragState.lastT = now
  }

  const onWindowMouseUp = () => {
    if (!dragState) return
    if (dragState.moved) {
      suppressNextClick = true
      state.orbitVelocity = dragState.velocity
      state.targetSpread = 0
    }
    dragState = null
    canvas.classList.remove('is-dragging')
  }

  window.addEventListener('mousemove', onWindowMouseMove)
  window.addEventListener('mouseup', onWindowMouseUp)

  canvas.addEventListener('mousemove', (ev) => {
    if (dragState && dragState.moved) return
    const hit = hitTest(ev.clientX, ev.clientY)
    state.hoveredId = hit
    canvas.classList.toggle('is-pointer', Boolean(hit))
  })
  canvas.addEventListener('mouseleave', () => {
    state.hoveredId = null
    canvas.classList.remove('is-pointer')
  })
  canvas.addEventListener('wheel', (ev) => {
    ev.preventDefault()
    if (!isZoomed()) return
    const pt = pointerScreen(ev.clientX, ev.clientY)
    const factor = Math.exp(-ev.deltaY * 0.0015)
    zoomAtCursor(pt.x, pt.y, state.camera.targetScale * factor)
  }, { passive: false })

  canvas.addEventListener('click', (ev) => {
    if (suppressNextClick) {
      suppressNextClick = false
      return
    }
    const hit = hitTest(ev.clientX, ev.clientY)
    if (hit) {
      ev.stopPropagation()
      focusMemoryEvent(hit)
      return
    }
    // 空白处：1× 全貌不放大；放大态则关详情卡并还原全貌
    if (isZoomed()) {
      restoreOverview()
      return
    }
    if (state.selectedId) selectMemory(null)
    if (state.drawerOpen) setDrawer(false)
  })

  canvas.addEventListener('dblclick', (ev) => {
    const hit = hitTest(ev.clientX, ev.clientY)
    if (hit) return
    if (isZoomed() || state.selectedId) {
      ev.preventDefault()
      restoreOverview()
    }
  })

  handle.addEventListener('click', (ev) => {
    ev.stopPropagation()
    setDrawer(true)
  })
  drawerClose.addEventListener('click', (ev) => {
    ev.stopPropagation()
    setDrawer(false)
  })
  drawer.addEventListener('click', (ev) => ev.stopPropagation())

  const onKeyDown = (ev) => {
    if (ev.key === 'Escape') {
      if (state.selectedId) selectMemory(null)
      else if (isZoomed()) resetZoom()
      else if (state.drawerOpen) setDrawer(false)
      return
    }
    const tag = ev.target && ev.target.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return
    if ((ev.key === 'b' || ev.key === 'B') && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
      setDrawer(!state.drawerOpen)
    }
  }
  window.addEventListener('keydown', onKeyDown)

  let rafId = 0
  let lastTs = 0
  let alive = true

  function tick(ts) {
    if (!alive) return
    if (!lastTs) lastTs = ts
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000))
    lastTs = ts

    const dragging = Boolean(dragState && dragState.moved)
    if (dragging && !isZoomed()) {
      // 全貌态拖拽时，向右的基础水流始终存在：按住不动也会微微向右回涌
      if (!state.paused) {
        state.orbitAngle += BASE_ORBIT_SPEED * dt
        if (!(dragState.totalDx < -6)) state.orbitVelocity = BASE_ORBIT_SPEED
      }
    } else if (dragging) {
      // 放大态保持 v0.5.6：角度由指针直接带动
    } else if (state.paused) {
      state.orbitVelocity = 0
    } else if (state.focusTarget != null) {
      const diff = wrapAngle(state.focusTarget - state.orbitAngle)
      if (Math.abs(diff) < 0.004) {
        state.orbitAngle = state.focusTarget
        state.focusTarget = null
        state.orbitVelocity = BASE_ORBIT_SPEED * FOCUS_ORBIT_FACTOR
      } else {
        const step = diff * Math.min(1, dt * 2.4)
        state.orbitAngle += step
        state.orbitVelocity = dt > 0 ? step / dt : 0
      }
    } else {
      let factor = 1
      if (state.selectedId && isZoomed()) factor = FOCUS_ORBIT_FACTOR
      else if (state.hoveredId || state.selectedId) factor = SEA_CONFIG.hoverSpeedFactor
      const desired = BASE_ORBIT_SPEED * factor
      state.orbitVelocity = decayOrbitVelocity(state.orbitVelocity, desired, dt)
      state.orbitAngle += state.orbitVelocity * dt
    }

    if (isZoomed()) state.targetSpread = 0
    const sp = stepCriticalSpring(state.spread, state.spreadVel, state.targetSpread, dt, 7.2)
    state.spread = sp.pos
    state.spreadVel = sp.vel
    if (Math.abs(state.targetSpread - state.spread) < 0.0004 && Math.abs(state.spreadVel) < 0.002) {
      state.spread = state.targetSpread
      state.spreadVel = 0
    }
    if (state.spread < 0) state.spread = 0
    if (state.spread > 1) state.spread = 1

    updateFollowTarget()
    const cam = state.camera
    const s1 = stepCriticalSpring(cam.scale, cam.vScale, cam.targetScale, dt)
    const s2 = stepCriticalSpring(cam.panX, cam.vPanX, cam.targetPanX, dt)
    const s3 = stepCriticalSpring(cam.panY, cam.vPanY, cam.targetPanY, dt)
    cam.scale = s1.pos
    cam.vScale = s1.vel
    cam.panX = s2.pos
    cam.vPanX = s2.vel
    cam.panY = s3.pos
    cam.vPanY = s3.vel
    if (
      Math.abs(cam.targetScale - cam.scale) < 0.0006 &&
      Math.abs(cam.vScale) < 0.002 &&
      Math.hypot(cam.targetPanX - cam.panX, cam.targetPanY - cam.panY) < 0.2 &&
      Math.hypot(cam.vPanX, cam.vPanY) < 0.4
    ) {
      cam.scale = cam.targetScale
      cam.panX = cam.targetPanX
      cam.panY = cam.targetPanY
      cam.vScale = 0
      cam.vPanX = 0
      cam.vPanY = 0
    }

    renderFrame(ts / 1000)
    rafId = window.requestAnimationFrame(tick)
  }

  let resizeObserver = null
  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(() => resizeCanvas())
    resizeObserver.observe(root)
  }
  window.addEventListener('resize', resizeCanvas)

  resizeCanvas()
  renderTitle()
  renderDrawer()
  renderFrame(0)
  rafId = window.requestAnimationFrame(tick)

  let feedSignature = ''
  function feedSig(feed) {
    return (feed.items || []).map((it) => it.id + '@' + (it.updatedAt || '')).join('|') + '#' + feed.items.length
  }
  function applyFeed(feed, force = false) {
    if (!alive || !feed) return
    const sig = feedSig(feed)
    if (!force && sig === feedSignature && feed.connected === state.feed.connected) return
    feedSignature = sig
    state.feed = feed
    rebuildStars()
    if (state.selectedId && !feed.items.some((it) => it.id === state.selectedId)) state.selectedId = null
    renderTitle()
    renderDrawer()
    renderDetailCard()
  }
  rebuildStars()
  feedSignature = feedSig(state.feed)
  fetchMemoryFeed().then((feed) => applyFeed(feed, true))
  // 用户自己新增记忆事件后，星海随之更新：新事件占掉一个空囊
  const pollTimer = window.setInterval(() => {
    fetchMemoryFeed().then((feed) => applyFeed(feed))
  }, 5000)

  const previewApi = {
    selectMemory(id, bringFront = false) {
      selectMemory(id, { bringFront })
      renderFrame(performance.now() / 1000)
      return state.selectedId
    },
    setDrawer(open) {
      setDrawer(open)
    },
    setSource(src) {
      if (SOURCES[src]) {
        state.activeSource = src
        dropSelectionIfFiltered()
        renderDrawer()
      }
    },
    setLayer(layer) {
      if (layer === 'all' || LAYERS[layer]) {
        state.activeLayer = layer
        dropSelectionIfFiltered()
        renderDrawer()
      }
    },
    setAngle(rad) {
      if (Number.isFinite(rad)) {
        state.focusTarget = null
        state.orbitAngle = rad
        renderFrame(0)
      }
    },
    pause() {
      state.paused = true
      state.orbitVelocity = 0
    },
    resume() {
      state.paused = false
      state.orbitVelocity = BASE_ORBIT_SPEED
    },
    focusMemory(id, bringFront = false) {
      focusMemoryEvent(id, { bringFront })
      return state.selectedId
    },
    resetZoom(immediate = false) {
      resetZoom(immediate)
      renderFrame(performance.now() / 1000)
      return previewApi.getCamera()
    },
    getCamera() {
      const c = state.camera
      return {
        scale: c.scale,
        panX: c.panX,
        panY: c.panY,
        targetScale: c.targetScale,
        targetPanX: c.targetPanX,
        targetPanY: c.targetPanY,
        isZoomed: isZoomed(),
      }
    },
    getSpread() {
      return { spread: state.spread, targetSpread: state.targetSpread, spreadVel: state.spreadVel }
    },
    getDustSample(limit = 40) {
      const n = Math.min(limit, dust.length)
      const out = []
      for (let i = 0; i < n; i++) {
        const d = dust[i]
        const p = projectParticle(d, state.orbitAngle, geom, state.spread)
        const base = projectParticle(d, state.orbitAngle, geom, 0)
        out.push({
          radius: d.radius,
          bloomRadius: bloomedOrbit(d, state.spread).radius,
          sx: p.sx,
          sy: p.sy,
          baseSx: base.sx,
          baseSy: base.sy,
        })
      }
      return out
    },
    getStars() {
      return state.projected.map((p) => ({
        id: p.star.item.id,
        title: p.star.item.title,
        layer: p.star.item.layer,
        source: p.star.item.source,
        sx: p.sx,
        sy: p.sy,
        depth: p.depth,
        occ: p.occ,
        matched: p.matched,
      }))
    },
    getState() {
      return {
        totalItems: state.feed.items.length,
        starCount: state.stars.length,
        sacCount: dust.length,
        emptySacCount: dust.length - state.occupiedSacs.size,
        occupiedSacCount: state.occupiedSacs.size,
        overflowCount: state.sacOverflow.length,
        starPointCount: dust.length + state.sacOverflow.length,
        mistCount: mist.length,
        sacAssignment: Object.assign({}, state.sacAssignment),
        workboard: drawer.dataset.workboard,
        matchedItems: state.feed.items.filter(isMatched).length,
        activeSource: state.activeSource,
        activeLayer: state.activeLayer,
        selectedId: state.selectedId,
        drawerOpen: state.drawerOpen,
        orbitAngle: state.orbitAngle,
        orbitVelocity: state.orbitVelocity,
        spread: state.spread,
        targetSpread: state.targetSpread,
        followId: state.followId,
        visibleLabels: [...labelDom.values()].filter((b) => !b.classList.contains('is-hidden')).length,
        camera: previewApi.getCamera(),
      }
    },
    destroy() {
      alive = false
      window.clearInterval(pollTimer)
      if (rafId) window.cancelAnimationFrame(rafId)
      if (resizeObserver) resizeObserver.disconnect()
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('mousemove', onWindowMouseMove)
      window.removeEventListener('mouseup', onWindowMouseUp)
      if (window.__dfykPreview === previewApi) delete window.__dfykPreview
      root.remove()
    },
  }
  if (typeof window !== 'undefined') window.__dfykPreview = previewApi
  return previewApi
}
