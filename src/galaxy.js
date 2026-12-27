/**
 * 浓密 3D 倾斜颗粒银河星盘引擎（0.5.7）。
 * - 5,500 颗 1.0–2.2px 纯白/冰蓝加色星尘 + 200 缕旋臂星雾，4 条对数螺旋臂（主臂更密更亮）与暗尘带
 * - 俯视倾角 73°（投影纵横比 cos73°≈0.292）、roll 0° 左右水平，盘心在画面高度 0.635，环绕腰身到裙摆，整片星盘绕大肥鱼竖直中轴（Y 轴）缓慢公转
 * - 后景旋臂经过人物背后时遮挡淡出；前景更亮更锐利；只对脸部、长发核心与胸口柔和羽化，不削空中央星盘
 * - 全部记忆嵌入 4 条旋臂，作为星盘里更璀璨的记忆亮星
 */
import { LAYERS } from './layer-names.js'

export const CAMERA_CONFIG = {
  minScale: 1.0,
  maxScale: 2.8,
  clickZoomScale: 2.1,
  zoomedThreshold: 1.05,
  zoomedLabelCount: 11,
  springOmega: 6.6,
}

// 默认公转角速度：前景（sin(theta) > 0）星粒屏幕 x 随时间增大，即持续向右流动
export const BASE_ORBIT_SPEED = 0.052
export const FOCUS_ORBIT_FACTOR = 0.1
export const ORBIT_RELEASE_DECAY = 2.4

/**
 * 二阶临界阻尼弹簧（zeta = 1）的精确离散解，时间步长无关。
 * 起步柔和、落点停稳、无过冲；中途改目标时位置与速度连续。
 */
export function stepCriticalSpring(pos, vel, target, dt, omega = CAMERA_CONFIG.springOmega) {
  const t = Math.max(0, Math.min(0.05, Number(dt) || 0))
  const x = pos - target
  const b = vel + omega * x
  const e = Math.exp(-omega * t)
  return {
    pos: target + (x + b * t) * e,
    vel: (b - omega * (x + b * t)) * e,
  }
}

export function decayOrbitVelocity(velocity, target, dt, decayRate = ORBIT_RELEASE_DECAY) {
  const t = Math.max(0, Math.min(0.05, Number(dt) || 0))
  return velocity + (target - velocity) * (1 - Math.exp(-t * decayRate))
}

/** 水平拖拽像素 → 轨道角增量。向左拖（dx < 0）使前景星粒向左走。 */
export function dragPixelsToOrbitDelta(dx, radiusPx) {
  const r = Math.max(80, Number(radiusPx) || 320)
  return (Number(dx) || 0) / r
}

export function clampCameraPan(scale, panX, panY, width, height) {
  const s = Math.max(CAMERA_CONFIG.minScale, Math.min(CAMERA_CONFIG.maxScale, Number(scale) || 1))
  if (s <= 1.0005) return { scale: 1, panX: 0, panY: 0 }
  const minX = width * (1 - s)
  const minY = height * (1 - s)
  return {
    scale: s,
    panX: Math.max(minX, Math.min(0, Number(panX) || 0)),
    panY: Math.max(minY, Math.min(0, Number(panY) || 0)),
  }
}

export function worldToScreen(wx, wy, camera) {
  const s = camera && camera.scale ? camera.scale : 1
  const px = camera && camera.panX ? camera.panX : 0
  const py = camera && camera.panY ? camera.panY : 0
  return { sx: wx * s + px, sy: wy * s + py }
}

export function screenToWorld(sx, sy, camera) {
  const s = camera && camera.scale ? camera.scale : 1
  const px = camera && camera.panX ? camera.panX : 0
  const py = camera && camera.panY ? camera.panY : 0
  return { wx: (sx - px) / s, wy: (sy - py) / s }
}


export const BLOOM_DRAG_THRESHOLD = 6
export const BLOOM_DRAG_SCALE = 240

/** 向右拖拽的散开目标：柔和饱和，始终落在 [0, 1]。 */
export function targetSpreadFromDrag(totalDx, threshold = BLOOM_DRAG_THRESHOLD) {
  const x = Math.max(0, (Number(totalDx) || 0) - threshold)
  return Math.min(1, 1 - Math.exp(-x / BLOOM_DRAG_SCALE))
}

/** 向左累积拖拽的非线性阻力，累积越大阻力越重，返回 (0, 1]。 */
export function leftDragResistance(leftAccumPx) {
  const a = Math.max(0, Number(leftAccumPx) || 0)
  return 1 / (1 + a / 170)
}

function bloomSeed(n) {
  return mulberry32((n >>> 0) ^ 0x9e3779b9)
}

/** 为粒子写入确定性散开参数，不消耗原有随机序列，因此不改变原本星盘位置。 */
export function attachBloomParams(p, seed) {
  const rand = bloomSeed(seed)
  const outer = Math.min(1, Math.max(0, p.radius))
  let bloomRadial = (0.94 - outer * 0.48) * (0.92 + rand() * 0.08)
  bloomRadial = Math.max(0.42, Math.min(0.95, bloomRadial))
  p.bloomRadial = bloomRadial
  p.bloomLiftY = (rand() * 2 - 1) * 0.38
  p.bloomAngleOffset = (rand() * 2 - 1) * 0.16
  return p
}

/** spread === 0 时精确回到原始半径、相位与高度。 */
export function bloomedOrbit(p, spread) {
  const s = Math.max(0, Math.min(1, Number(spread) || 0))
  if (s === 0) return { radius: p.radius, thetaOffset: 0, height: p.height }
  const innerBoost = 0.62 + 0.55 * (1 - Math.min(1, p.radius))
  return {
    radius: p.radius + (p.bloomRadial || 0) * s * innerBoost,
    thetaOffset: (p.bloomAngleOffset || 0) * s,
    height: p.height + (p.bloomLiftY || 0) * s,
  }
}

export function projectParticle(p, orbit, geom, spread) {
  const b = bloomedOrbit(p, spread)
  return projectOrbitPoint(b.radius, p.theta0 - orbit + b.thetaOffset, b.height, geom)
}

export const SEA_CONFIG = {
  dustCount: 5500,
  mistCount: 200,
  armCount: 4,
  spiralTwist: 2.9,
  tiltDeg: 74,
  rollDeg: 0,
  orbitSpeedRadPerSec: 0.052,
  hoverSpeedFactor: 0.2,
  centerXRatio: 0.5,
  centerYRatio: 0.455,
  hitRadiusPx: 15,
  defaultLabelCount: 5,
}

// 人物轮廓（归一化屏幕坐标，贴合 v4 16:9 画面）
export const CHARACTER_ZONES = {
  head: { cx: 0.495, cy: 0.262, rx: 0.05, ry: 0.078 },
  hair: { cx: 0.5, cy: 0.36, rx: 0.112, ry: 0.12 },
  torso: { cx: 0.498, cy: 0.47, rx: 0.07, ry: 0.12 },
  tail: { cx: 0.598, cy: 0.515, rx: 0.062, ry: 0.135 },
  dress: { cx: 0.502, cy: 0.68, rx: 0.108, ry: 0.165 },
}

function mulberry32(seed) {
  let a = seed >>> 0
  return function rand() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussianRand(rand) {
  let u = 0
  let v = 0
  while (u === 0) u = rand()
  while (v === 0) v = rand()
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v)
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function hashString(str) {
  let h = 2166136261
  const s = String(str || '')
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function getSeaGeometry(width, height) {
  const w = Math.max(320, Number(width) || 1440)
  const h = Math.max(320, Number(height) || 900)
  const tilt = (SEA_CONFIG.tiltDeg * Math.PI) / 180
  const roll = (SEA_CONFIG.rollDeg * Math.PI) / 180
  const R = Math.min(w * 0.45, h * 0.72)
  return {
    width: w,
    height: h,
    cx: w * SEA_CONFIG.centerXRatio,
    cy: h * SEA_CONFIG.centerYRatio,
    R,
    Rx: R,
    Ry: R,
    cosTilt: Math.cos(tilt),
    sinTilt: Math.sin(tilt),
    cosRoll: Math.cos(roll),
    sinRoll: Math.sin(roll),
    fov: R * 3.0,
  }
}

/**
 * 倾斜星盘投影，星盘绕竖直 Y 轴公转。
 * radius: 盘面半径（相对 R）；height: 盘面厚度方向偏移（相对 R）；theta: 当前相位。
 * sin(theta) > 0 为身前（前景）。
 */
export function projectOrbitPoint(radius, theta, height, geom) {
  const rad = radius * geom.R
  const x3 = rad * Math.cos(theta)
  const z3 = rad * Math.sin(theta)
  const y3 = height * geom.R

  // 绕 X 轴倾斜：俯视倾角越大，盘面在屏幕上越扁
  const yTilt = y3 * geom.sinTilt + z3 * geom.cosTilt
  const zCam = z3 * geom.sinTilt - y3 * geom.cosTilt

  const xRoll = x3 * geom.cosRoll - yTilt * geom.sinRoll
  const yRoll = x3 * geom.sinRoll + yTilt * geom.cosRoll

  const denom = Math.max(geom.fov * 0.28, geom.fov - zCam)
  const persp = geom.fov / denom
  const orbitDepth = Math.sin(theta)
  const frontness = Math.max(0, Math.min(1, (orbitDepth + 1) / 2))
  return {
    sx: geom.cx + xRoll * persp,
    sy: geom.cy + yRoll * persp,
    depth: orbitDepth,
    zCam,
    frontness,
    isFront: orbitDepth > 0,
    persp,
  }
}

export function spiralArmAngle(radius, armIdx) {
  const armBase = (armIdx / SEA_CONFIG.armCount) * Math.PI * 2
  return armBase + Math.pow(radius, 0.9) * SEA_CONFIG.spiralTwist + Math.log(1 + radius * 2.3) * 0.65
}

function ellipseDist(nx, ny, z) {
  const dx = (nx - z.cx) / z.rx
  const dy = (ny - z.cy) / z.ry
  return Math.sqrt(dx * dx + dy * dy)
}

/**
 * 人物遮挡/避让系数。
 * 后景：穿过人物背后区域时强遮挡淡出（几乎看不见），营造从她身后绕过去的穿插感。
 * 前景：经过脸部、长发与上半身时柔和羽化降透明，裙摆处允许更轻透地掠过。
 */
export function getCharacterOcclusion(nx, ny, depth) {
  const Z = CHARACTER_ZONES
  const soft = (z, inner, outer) => smoothstep(inner, outer, ellipseDist(nx, ny, z))
  if (depth <= 0) {
    // 后景：经过人物整体轮廓背面时遮挡淡出
    const m =
      soft(Z.head, 0.9, 1.25) *
      soft(Z.hair, 0.86, 1.22) *
      soft(Z.torso, 0.9, 1.25) *
      soft(Z.tail, 0.86, 1.2) *
      soft(Z.dress, 0.88, 1.2)
    return 0.05 + 0.95 * m
  }
  // 前景：只对脸部、冰蓝长发核心与胸口柔和羽化，裙摆与身周保持星盘完整
  const face = 0.08 + 0.92 * soft(Z.head, 0.95, 1.8)
  const hairCore = { cx: 0.5, cy: 0.35, rx: 0.085, ry: 0.1 }
  const chest = { cx: 0.498, cy: 0.455, rx: 0.05, ry: 0.075 }
  const hair = 0.42 + 0.58 * soft(hairCore, 0.7, 1.5)
  const torso = 0.45 + 0.55 * soft(chest, 0.7, 1.6)
  return face * hair * torso
}

export function isInsideCharacterLabelZone(nx, ny) {
  const zones = [
    { cx: 0.495, cy: 0.27, rx: 0.085, ry: 0.115 },
    { cx: 0.5, cy: 0.37, rx: 0.135, ry: 0.14 },
    { cx: 0.498, cy: 0.48, rx: 0.095, ry: 0.14 },
    { cx: 0.598, cy: 0.515, rx: 0.08, ry: 0.15 },
    { cx: 0.502, cy: 0.68, rx: 0.125, ry: 0.18 },
  ]
  return zones.some((z) => ellipseDist(nx, ny, z) < 1)
}

export const DUST_PALETTE = [
  { core: '#ffffff', mid: 'rgba(255,255,255,0.8)', edge: 'rgba(210,238,255,0)' },
  { core: '#eaf6ff', mid: 'rgba(200,232,255,0.72)', edge: 'rgba(150,210,255,0)' },
  { core: '#cfeeff', mid: 'rgba(140,208,255,0.66)', edge: 'rgba(100,180,255,0)' },
]

/**
 * 星盘尘粒：5,500 颗 1.0–2.2px 微粒，4 条对数螺旋臂。
 * 第 0、2 条为主臂（更密更亮、更窄），第 1、3 条为次臂（轻盈呼应），臂间留暗尘带。
 */
export function createSeaDust(count = SEA_CONFIG.dustCount) {
  const rand = mulberry32(20261228)
  const arms = SEA_CONFIG.armCount
  const out = new Array(count)
  for (let i = 0; i < count; i++) {
    const arm = i % arms
    const major = arm % 2 === 0
    const roll0 = rand()
    const kind = roll0 < 0.86 ? 'arm' : roll0 < 0.93 ? 'clump' : 'field'
    const u = rand()
    let radius = 0.12 + Math.pow(u, 0.78) * 0.92
    let theta0
    let ridge = 1
    if (kind === 'arm' || kind === 'clump') {
      const spread = (major ? 0.085 : 0.12) + radius * (major ? 0.11 : 0.15)
      let gss = gaussianRand(rand) * spread
      if (kind === 'clump') gss *= 0.45
      const filament = Math.sin(radius * 17 + arm * 1.9) * 0.028
      theta0 = spiralArmAngle(radius, arm) + gss + filament
      ridge = Math.exp(-(gss * gss) / (2 * spread * spread))
      if (kind === 'clump') ridge = Math.min(1.25, ridge + 0.25)
    } else {
      theta0 = rand() * Math.PI * 2
      ridge = 0.18
    }
    const thickness = (0.012 + (1 - Math.min(1, radius)) * 0.02) * (kind === 'field' ? 1.8 : 1)
    const height = gaussianRand(rand) * thickness

    const sparkle = rand() < 0.07
    const size = sparkle ? 1.8 + rand() * 0.4 : 1.0 + Math.pow(rand(), 1.2) * 0.8
    const c = rand()
    const spriteIdx = c < 0.42 ? 0 : c < 0.76 ? 1 : 2

    const innerFade = smoothstep(0.1, 0.24, radius)
    const outerFade = 1 - smoothstep(0.88, 1.06, radius)
    const armGain = major ? 1.0 : 0.78
    const baseAlpha = Math.min(1, (0.34 + ridge * 0.62 + (sparkle ? 0.15 : 0)) * armGain * innerFade * outerFade)

    out[i] = attachBloomParams({
      radius,
      theta0,
      height,
      size,
      spriteIdx,
      baseAlpha,
      arm,
      twPhase: rand() * Math.PI * 2,
      twSpeed: 0.6 + rand() * 1.3,
    }, 0x51a7 + i * 17)
  }
  return out
}

/**
 * 旋臂星雾：200 缕沿 4 条旋臂分布的细窄柔光，让旋臂骨架连贯，但不糊成雾。
 */
export function createArmMist(count = SEA_CONFIG.mistCount) {
  const rand = mulberry32(20261229)
  const arms = SEA_CONFIG.armCount
  const out = new Array(count)
  for (let i = 0; i < count; i++) {
    const arm = i % arms
    const major = arm % 2 === 0
    const t = (Math.floor(i / arms) + 0.5) / (count / arms)
    const radius = 0.18 + t * 0.8
    const theta0 = spiralArmAngle(radius, arm) + (rand() - 0.5) * 0.06
    const fade = smoothstep(0.16, 0.3, radius) * (1 - smoothstep(0.84, 1.0, radius))
    out[i] = attachBloomParams({
      radius,
      theta0,
      height: 0,
      radiusPx: 18 + rand() * 16,
      alpha: (major ? 0.07 : 0.045) * fade,
      tint: major ? 1 : 2,
    }, 0x62b8 + i * 31)
  }
  return out
}

const LAYER_TINT = {
  front: 0,
  recap: 1,
  edge: 2,
  long: 3,
  archive: 4,
}

/**
 * 全部记忆一一嵌入 4 条银河旋臂，作为星盘里更璀璨的记忆亮星。
 */
export function mapMemoriesToOrbit(items) {
  const list = Array.isArray(items) ? items : []
  const n = list.length
  const ordered = list.slice().sort((a, b) => String(a.id).localeCompare(String(b.id), 'zh-CN', { numeric: true }))
  const arms = SEA_CONFIG.armCount
  return ordered.map((item, idx) => {
    const rand = mulberry32(hashString(item.id) ^ 0x51f2a3)
    const arm = idx % arms
    const rank = Math.floor(idx / arms)
    const perArm = Math.max(1, Math.ceil(n / arms))
    const t = perArm <= 1 ? 0.5 : (rank + 0.5) / perArm
    // 半径 0.34–0.98：避开盘心人物核心，沿旋臂向外铺开
    const radius = 0.34 + t * 0.64 + (rand() - 0.5) * 0.04
    const theta0 = spiralArmAngle(radius, arm) + (rand() - 0.5) * 0.1
    const height = (rand() - 0.5) * 0.02
    const heat = Number(item.heat) || 0.5
    return attachBloomParams({
      item,
      radius: Math.max(0.3, Math.min(1.0, radius)),
      theta0,
      height,
      arm,
      tint: LAYER_TINT[item.layer] ?? 1,
      size: 2.2 + heat * 1.6 + (item.layer === 'archive' ? -0.3 : 0),
      pulsePhase: rand() * Math.PI * 2,
      index: idx,
      total: n,
    }, (hashString(item.id) ^ 0x77c1) >>> 0)
  })
}

/**
 * 计算把某颗星粒带到正前方所需的轨道角：theta0 - orbit = pi/2。
 */
export function orbitAngleToBringFront(theta0) {
  return theta0 - Math.PI / 2
}

/**
 * 默认标签：只取最靠近前景、彼此充分错开、且不压人物与抽屉的少数星粒。
 */
export function pickDefaultLabels(projected, geom, opts = {}) {
  const {
    hoveredId = null,
    selectedId = null,
    maxLabels = SEA_CONFIG.defaultLabelCount,
    rightInset = 40,
    leftInset = 0,
    camera = null,
  } = opts
  const { width, height } = geom
  const scale = camera && camera.scale ? camera.scale : 1
  const zoomed = scale >= 1.45
  const minDepth = zoomed ? -0.75 : 0.25
  const padX = zoomed ? 12 : 26
  const padY = zoomed ? 8 : 18
  const centerScreenX = camera ? geom.cx * scale + (camera.panX || 0) : geom.cx
  const result = new Map()
  const placed = []
  placed.push({ x1: 0, y1: 0, x2: 250, y2: 64 })
  if (scale > CAMERA_CONFIG.zoomedThreshold) {
    placed.push({ x1: width - rightInset - 170, y1: height - 66, x2: width, y2: height })
  }

  const overlaps = (a, b) =>
    !(a.x2 + padX < b.x1 || a.x1 - padX > b.x2 || a.y2 + padY < b.y1 || a.y1 - padY > b.y2)

  const candidates = projected
    .filter((p) => p.visible && p.depth > minDepth)
    .sort((a, b) => (b.depth + (b.star.item.heat || 0) * 0.25) - (a.depth + (a.star.item.heat || 0) * 0.25))

  let count = 0
  for (const p of candidates) {
    if (count >= maxLabels) break
    const item = p.star.item
    if (item.id === hoveredId || item.id === selectedId) continue
    if (p.sx < 40 + leftInset || p.sx > width - rightInset - 30 || p.sy < 68 || p.sy > height - 34) continue
    const title = item.title.length > 12 ? item.title.slice(0, 11) + '…' : item.title
    const text = item.shortDate ? item.shortDate + ' ' + title : title
    const w = text.length * 11 + 16
    const prefSide = p.sx < centerScreenX ? 'left' : 'right'
    const trySides = zoomed ? [prefSide, prefSide === 'left' ? 'right' : 'left'] : [prefSide]
    const wp = screenToWorld(p.sx, p.sy, camera)
    if (isInsideCharacterLabelZone(wp.wx / width, wp.wy / height)) continue
    let chosen = null
    for (const side of trySides) {
      const x1 = side === 'right' ? p.sx + 9 : p.sx - 9 - w
      const box = { x1, y1: p.sy - 10, x2: x1 + w, y2: p.sy + 10 }
      if (box.x1 < 12 || box.x2 > width - rightInset) continue
      const mx = (box.x1 + box.x2) / 2
      const w1 = screenToWorld(box.x1, p.sy, camera)
      const wm = screenToWorld(mx, p.sy, camera)
      const w2 = screenToWorld(box.x2, p.sy, camera)
      if (
        isInsideCharacterLabelZone(w1.wx / width, w1.wy / height) ||
        isInsideCharacterLabelZone(wm.wx / width, wm.wy / height) ||
        isInsideCharacterLabelZone(w2.wx / width, w2.wy / height)
      ) continue
      if (placed.some((b) => overlaps(box, b))) continue
      chosen = { side, box }
      break
    }
    if (!chosen) continue
    placed.push(chosen.box)
    result.set(item.id, { side: chosen.side, text, opacity: Math.min(0.96, (zoomed ? 0.72 : 0.62) + p.frontness * 0.28) })
    count += 1
  }
  return result
}
