/**
 * dsh-dafeiyu-kanban 0.5.7 冒烟单测：
 * 1. 插件壳、版本号、PANEL_ID 与 v4 视频/封面素材核验
 * 2. 绕竖直中轴公转投影、前后景深、人物遮挡与全部记忆一一映射核验
 * 3. 主画面去掉顶部旧分层栏、右侧拉手与抽屉结构核验
 * 4. 宿主直读（含 { browsingNotes, wishlist }）与跨源去重核验
 * 5. 零禁忌词核验
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readHostMemoryFeed, extractPhoneNotesList } from '../lib/feed-read.js'
import { EMPTY_MEMORY_FEED } from '../src/host-data.js'
import { SAC_COUNT, assignSacs } from '../src/sacs.js'
import { DEMO_MEMORY_FEED, normalizeFeedPayload } from '../src/host-data.js'
import {
  SEA_CONFIG,
  createSeaDust,
  createArmMist,
  getSeaGeometry,
  projectOrbitPoint,
  getCharacterOcclusion,
  mapMemoriesToOrbit,
  pickDefaultLabels,
  orbitAngleToBringFront,
  spiralArmAngle,
  CAMERA_CONFIG,
  clampCameraPan,
  worldToScreen,
  screenToWorld,
  BASE_ORBIT_SPEED,
  stepCriticalSpring,
  decayOrbitVelocity,
  dragPixelsToOrbitDelta,
  targetSpreadFromDrag,
  leftDragResistance,
  bloomedOrbit,
  projectParticle,
} from '../src/galaxy.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')

// 1. 插件壳
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
assert.equal(pkg.name, 'dafeiyu-memory')
assert.equal(pkg.version, '0.5.8')
assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml')
assert.equal(pkg.dsh?.client?.platform, 'web')
assert.ok(fs.existsSync(path.join(root, 'cordis.patch.yml')))
assert.ok(fs.existsSync(path.join(root, 'icon.svg')))

const clientBundle = fs.readFileSync(path.join(root, 'client', 'client.js'), 'utf8')
assert.ok(clientBundle.includes("MODULE_ID = 'dafeiyu-memory'"))
assert.ok(/PANEL_ID\s*=\s*['"]dafeiyu-kanban['"]/.test(clientBundle))
assert.ok(clientBundle.length < 300_000, 'client.js 不应塞入 base64 视频')

const envAssets = fs.readFileSync(path.join(root, 'src', 'env-assets.js'), 'utf8')
assert.ok(envAssets.includes('/dafeiyu-memory/assets/bg/'))
assert.ok(envAssets.includes('/dafeiyu-memory/assets/bg/'))

const mp4Stat = fs.statSync(path.join(root, 'assets', 'bg', 'dafeiyu-bg-loop.mp4'))
const jpgStat = fs.statSync(path.join(root, 'assets', 'bg', 'dafeiyu-bg-poster.jpg'))
assert.ok(mp4Stat.size > 1_000_000)
assert.ok(jpgStat.size > 50_000)

// 2. 绕竖直中轴公转
const geom = getSeaGeometry(1440, 900)
const front = projectOrbitPoint(0.8, Math.PI / 2, 0, geom)
const back = projectOrbitPoint(0.8, -Math.PI / 2, 0, geom)
const side = projectOrbitPoint(0.8, 0, 0, geom)
assert.ok(front.depth > 0 && front.isFront, 'sin(theta)>0 应为身前')
assert.ok(back.depth < 0 && !back.isFront, 'sin(theta)<0 应为身后')
assert.ok(front.persp > back.persp, '前景透视应更大')
assert.ok(side.sx > geom.cx + 0.7 * geom.Rx, '侧面星粒应落在中轴右侧轨道边缘')
assert.ok(Math.abs((front.sx + back.sx) / 2 - geom.cx) < 0.03 * geom.R, '正前与正后应围绕竖直中轴对称（透视仅轻微偏移）')
assert.equal(SEA_CONFIG.rollDeg, 0, 'roll 应为 0°，星盘左右水平')
assert.ok(Math.abs(SEA_CONFIG.centerYRatio - 0.455) < 1e-9)
// 水平椭圆纵横比：左右边缘连线应水平，垂直跨度 / 水平跨度落在 0.26–0.32
{
  const L = projectOrbitPoint(0.9, Math.PI, 0, geom)
  const Rr = projectOrbitPoint(0.9, 0, 0, geom)
  let minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity
  for (let k = 0; k < 720; k++) {
    const q = projectOrbitPoint(0.9, (k / 720) * Math.PI * 2, 0, geom)
    minY = Math.min(minY, q.sy); maxY = Math.max(maxY, q.sy)
    minX = Math.min(minX, q.sx); maxX = Math.max(maxX, q.sx)
  }
  const ratio = (maxY - minY) / (maxX - minX)
  assert.ok(Math.abs(L.sy - Rr.sy) < 0.5, '左右边缘应在同一水平线上')
  assert.ok(ratio >= 0.26 && ratio <= 0.32, '水平椭圆纵横比应在 0.26–0.32，实际 ' + ratio.toFixed(3))
  console.log('disk aspect ratio', ratio.toFixed(4))
}
// 星盘是扁平椭圆：正前方星粒的屏幕纵向偏移应明显小于横向半径
assert.ok(Math.abs(front.sy - geom.cy) < 0.7 * 0.8 * geom.R, '星盘应呈倾斜椭圆')
// 绕一整圈回到原位
const again = projectOrbitPoint(0.8, Math.PI / 2 + Math.PI * 2, 0, geom)
assert.ok(Math.abs(again.sx - front.sx) < 1e-6)

// 人物遮挡：后景穿过脸部背后强淡出；前景脸部柔和降透明但不糊
const backFace = getCharacterOcclusion(0.495, 0.262, -0.5)
const frontFace = getCharacterOcclusion(0.495, 0.262, 0.5)
assert.ok(backFace < 0.1, '后景穿过人物背后应强遮挡')
assert.ok(frontFace < 0.35, '前景经过脸部应柔和降透明')
assert.equal(getCharacterOcclusion(0.15, 0.4, -0.5), 1)
assert.equal(getCharacterOcclusion(0.85, 0.4, 0.5), 1)

const dust = createSeaDust(SEA_CONFIG.dustCount)
assert.ok(dust.length >= 5200 && dust.length <= 5800)
assert.ok(dust.every((d) => d.size >= 1.0 && d.size <= 2.2))
assert.equal(new Set(dust.map((d) => d.arm)).size, 4, '应有 4 条旋臂')
const mist = createArmMist(SEA_CONFIG.mistCount)
assert.ok(mist.length >= 180 && mist.length <= 220)

// 用户安装包不带任何预填记忆：空 feed 没有任何条目
assert.equal(DEMO_MEMORY_FEED.items.length, 0, '安装包不应带演示记忆')
assert.equal(EMPTY_MEMORY_FEED.items.length, 0)
assert.equal(normalizeFeedPayload({ status: 'ok', connected: true, memoryItems: [], phoneNotes: [] }).items.length, 0)
assert.equal(normalizeFeedPayload(null).items.length, 0)

// 空囊规则
assert.equal(SAC_COUNT, 5500)
assert.equal(SAC_COUNT, dust.length, '空囊数 = 现在的星尘小星点数')
const mk = (n, prefix = 'ev') => Array.from({ length: n }, (_, i) => ({ id: `${prefix}-${i}`, title: `条目${i}`, layer: "edge", heat: 0.5, updatedAt: new Date(Date.UTC(2026, 0, 1) + i * 60000).toISOString() }))
const empty = assignSacs([], {})
assert.equal(Object.keys(empty.assignment).length, 0)
const three = mk(3)
const a1 = assignSacs(three, {})
assert.equal(Object.keys(a1.assignment).length, 3)
assert.equal(a1.occupied.size, 3)
assert.equal(a1.overflow.length, 0)
const a2 = assignSacs(three.slice().reverse(), {})
assert.deepEqual(a1.assignment, a2.assignment, '同一组事件重复打开应占同样的囊')
const four = three.concat([{ id: 'ev-new', updatedAt: '2026-03-01T00:00:00Z' }])
const a3 = assignSacs(four, a1.assignment)
for (const it of three) assert.equal(a3.assignment[it.id], a1.assignment[it.id], '新增事件不应挪动已占用的囊')
assert.equal(new Set(Object.values(a3.assignment)).size, 4)
const full = mk(SAC_COUNT, 'full')
const af = assignSacs(full, {})
assert.equal(af.occupied.size, SAC_COUNT)
assert.equal(af.overflow.length, 0)
const over = assignSacs(full.concat([{ id: 'full-extra', updatedAt: '2027-01-01T00:00:00Z' }]), af.assignment)
assert.deepEqual(over.overflow, ['full-extra'], '装满后新增事件才成为额外星点')
assert.equal(over.occupied.size, SAC_COUNT)
const lockFiltered = normalizeFeedPayload({ connected: true, memoryItems: [{ id: 'lock', kind: 'relationship-lock', title: '关系锁', text: '系统条目' }, { id: 'u1', title: '用户事件', text: '用户自己的一条记忆' }] })
assert.deepEqual(lockFiltered.items.map((i) => i.id), ['u1'], '系统自动写入的关系锁不占空囊')

// 带到正前方
const stars = mapMemoriesToOrbit(mk(96, "label"))
const target = orbitAngleToBringFront(stars[0].theta0)
const brought = projectOrbitPoint(stars[0].radius, stars[0].theta0 - target, stars[0].height, geom)
assert.ok(brought.depth > 0.99 && brought.isFront)

// 默认标签克制
const projected = stars.map((star) => {
  const p = projectOrbitPoint(star.radius, star.theta0 - 0.2, star.height, geom)
  return { star, ...p, visible: true }
})
const labels = pickDefaultLabels(projected, geom, {})
assert.ok(labels.size <= SEA_CONFIG.defaultLabelCount, '默认标签应只有少数几颗')

// 2.5 视图相机：边界钳制、坐标往返对齐、放大态短标题增多
assert.equal(CAMERA_CONFIG.minScale, 1.0)
assert.ok(CAMERA_CONFIG.maxScale >= 2.5)
assert.ok(CAMERA_CONFIG.clickZoomScale >= 1.8 && CAMERA_CONFIG.clickZoomScale <= 2.4)
const clamped0 = clampCameraPan(1.0, -50, -50, 1440, 900)
assert.deepEqual(clamped0, { scale: 1, panX: 0, panY: 0 })
const clampedEdge = clampCameraPan(2.1, 120, -5000, 1440, 900)
assert.equal(clampedEdge.panX, 0, '左边缘不可露黑边')
assert.equal(clampedEdge.panY, 900 * (1 - 2.1), '底边缘不可露黑边')
const testCam = clampCameraPan(2.1, -36, -453, 1440, 900)
const scPt = worldToScreen(420, 380, testCam)
const wkPt = screenToWorld(scPt.sx, scPt.sy, testCam)
assert.ok(Math.abs(wkPt.wx - 420) < 1e-6 && Math.abs(wkPt.wy - 380) < 1e-6, '世界/屏幕坐标往返应严格对齐')
const zoomedProjected = stars.map((star) => {
  const p = projectOrbitPoint(star.radius, star.theta0 - 0.2, star.height, geom)
  const sc = worldToScreen(p.sx, p.sy, testCam)
  const onScreen = sc.sx > -20 && sc.sx < 1460 && sc.sy > -20 && sc.sy < 920
  return { star, ...p, wx: p.sx, wy: p.sy, sx: sc.sx, sy: sc.sy, visible: onScreen }
})
const zoomedLabels = pickDefaultLabels(zoomedProjected, geom, { maxLabels: CAMERA_CONFIG.zoomedLabelCount, camera: testCam })
assert.ok(zoomedLabels.size > SEA_CONFIG.defaultLabelCount, '放大态局部短标题应比 1× 全貌更多，实际 ' + zoomedLabels.size)

// 3. 主画面结构：无顶部旧分层栏，有拉手与抽屉
const workbench = fs.readFileSync(path.join(root, 'src', 'workbench.js'), 'utf8')
assert.ok(!workbench.includes('dfyk-top-left'), '顶部左侧旧控件应移除')
assert.ok(!workbench.includes('dfyk-top-right'), '顶部右侧旧控件应移除')
assert.ok(!workbench.includes('dfyk-pill-group'), '顶部筛选胶囊应移除')
assert.ok(workbench.includes('大肥鱼 · 记忆星海'))
assert.ok(workbench.includes('dfyk-drawer-handle'))
assert.ok(workbench.includes('工作看板'))
assert.ok(workbench.includes('记忆工作看板'))
assert.ok(workbench.includes("ev.key === 'b'"))
assert.ok(workbench.includes('dfyk-mem-item'))
assert.ok(workbench.includes('dfyk-reset-zoom'), '应包含还原全貌按钮')
assert.ok(workbench.includes('还原全貌'))
assert.ok(workbench.includes("canvas.addEventListener('wheel'"), '应支持滚轮缩放')
assert.ok(workbench.includes("canvas.addEventListener('dblclick'"), '应支持双击空白还原')
assert.ok(workbench.includes('else if (isZoomed()) resetZoom()'), 'Esc 应支持三阶逐级退回')
assert.ok(workbench.includes("const stage = el('div', 'dfyk-stage')"), '背景与银河应在同一合成舞台')
assert.ok(workbench.includes('stage.appendChild(canvas)'))
assert.ok(workbench.includes('focusMemoryEvent'), '点击记忆事件才放大')
assert.ok(!workbench.includes('zoomToScreenPoint'), '空白点击不应再调用区域放大')
assert.ok(workbench.includes('stepCriticalSpring'), '放大过渡应使用临界阻尼弹簧')
assert.equal(workbench.split('getBoundingClientRect').length - 1, 1, 'getBoundingClientRect 只应在缓存舞台位置时调用一次')
assert.ok(workbench.includes('function cacheRootRect()'))
assert.ok(workbench.includes('dragPixelsToOrbitDelta'), '应支持按住拨动星盘')

// 默认前景向右：orbit 增大时，正面星粒屏幕 x 增大
{
  const a0 = 0.2
  const dt = 0.5
  const a1 = a0 + BASE_ORBIT_SPEED * dt
  const thetaFront = Math.PI / 2
  const p0 = projectOrbitPoint(0.72, thetaFront, 0, geom)
  const p1 = projectOrbitPoint(0.72, thetaFront - (a1 - a0), 0, geom)
  assert.ok(p0.depth > 0.9, '采样点应在前景')
  assert.ok(p1.sx > p0.sx, '默认公转时前景星粒应向右流动，dx=' + (p1.sx - p0.sx).toFixed(3))
  const left = dragPixelsToOrbitDelta(-80, geom.R)
  assert.ok(left < 0, '向左拖拽应减小轨道角')
  const pLeft = projectOrbitPoint(0.72, thetaFront - left, 0, geom)
  assert.ok(pLeft.sx < p0.sx, '向左拨动后前景星粒应向左移动')
  console.log('foreground dx right', (p1.sx - p0.sx).toFixed(3), 'left drag dx', (pLeft.sx - p0.sx).toFixed(3))
}

// 临界阻尼弹簧：无过冲、速度连续、最终停稳
{
  let pos = 1
  let vel = 0
  let maxPos = 1
  let prevVel = 0
  for (let i = 0; i < 180; i++) {
    const next = stepCriticalSpring(pos, vel, 2.1, 1 / 60)
    pos = next.pos
    vel = next.vel
    maxPos = Math.max(maxPos, pos)
    if (i === 0) assert.ok(pos < 1.08, '起步应柔和，不应瞬间跳到目标')
    prevVel = vel
  }
  assert.ok(maxPos <= 2.1008, '临界阻尼不应过冲，max=' + maxPos)
  assert.ok(Math.abs(pos - 2.1) < 0.002, '弹簧应停在目标，pos=' + pos)
  // 中途改目标，速度连续
  let p = 1.4
  let v = 1.1
  const before = v
  const mid = stepCriticalSpring(p, v, 1.0, 1 / 60)
  assert.ok(Math.abs(mid.vel - before) < 0.8, '改目标后速度应连续，不应瞬切')
  assert.ok(Math.abs(mid.pos - p) < 0.05, '改目标后位置应连续')
}

// 松手后角速度从负值平滑回到默认向右速度
{
  let v = -0.8
  const samples = []
  for (let i = 0; i < 120; i++) {
    v = decayOrbitVelocity(v, BASE_ORBIT_SPEED, 1 / 60)
    samples.push(v)
  }
  for (let i = 1; i < samples.length; i++) assert.ok(samples[i] >= samples[i - 1] - 1e-9, '回归过程应单调')
  assert.ok(samples[0] < 0, '松手瞬间应保留向左惯性')
  assert.ok(Math.abs(v - BASE_ORBIT_SPEED) < 0.01, '约 2 秒内应回到默认向右速度，v=' + v)
  console.log('release velocity end', v.toFixed(4))
}

assert.ok(clientBundle.includes('dfyk-drawer'))
assert.ok(SEA_CONFIG.hoverSpeedFactor <= 0.25)
assert.ok(SEA_CONFIG.hitRadiusPx >= 12 && SEA_CONFIG.hitRadiusPx <= 16)

// 4. 宿主直读与去重
const extracted = extractPhoneNotesList({
  browsingNotes: [{ id: 'bn1', title: '刷视频笔记A', note: '星河微粒参考' }],
  wishlist: [{ id: 'wl1', title: '种草星空灯', note: '深蓝水波纹' }],
})
assert.equal(extracted.length, 2)

const tmpDsh = fs.mkdtempSync(path.join(os.tmpdir(), 'dfyk-smoke-v5-'))
try {
  fs.mkdirSync(path.join(tmpDsh, 'data', 'dafeiyu-memory'), { recursive: true })
  fs.mkdirSync(path.join(tmpDsh, 'data', 'dafeiyu-phone'), { recursive: true })
  fs.writeFileSync(
    path.join(tmpDsh, 'data', 'dafeiyu-memory', 'memories.json'),
    JSON.stringify({
      items: [
        { id: 'm1', layer: 'prefrontal', title: '测试上下文', text: '正在看记忆星海', source: 'qq', importance: 0.9, updatedAt: '2026-12-26T01:00:00Z' },
        { id: 'm2', layer: 'neocortex-profile', title: '种草星空灯', text: '深蓝水波纹', source: 'phone', merged: true, importance: 0.85, updatedAt: '2026-12-25T12:00:00Z' },
      ],
    })
  )
  fs.writeFileSync(
    path.join(tmpDsh, 'data', 'dafeiyu-memory', 'meta.json'),
    JSON.stringify({ lastDecayAt: '2026-12-26T02:05:00.000Z', relationshipLock: '爸爸' })
  )
  fs.writeFileSync(
    path.join(tmpDsh, 'data', 'dafeiyu-phone', 'phone-notes.json'),
    JSON.stringify({
      browsingNotes: [{ id: 'p-browse-1', title: '刷视频星尘参考', note: '纯白冰蓝螺旋星盘', savedAt: '2026-12-25T14:00:00Z' }],
      wishlist: [
        { id: 'p-wish-dup', title: '种草星空灯', note: '深蓝水波纹', savedAt: '2026-12-25T12:00:00Z' },
        { id: 'p-wish-2', title: '静音机械键盘', note: '夜里打字轻柔不吵', savedAt: '2026-12-24T12:00:00Z' },
      ],
    })
  )
  const rawFeed = readHostMemoryFeed(tmpDsh)
  assert.equal(rawFeed.phoneNotes.length, 3)
  const normalized = normalizeFeedPayload(rawFeed)
  assert.equal(normalized.items.length, 4)
  assert.equal(normalized.items.filter((i) => i.source === 'phone').length, 3)
  assert.equal(normalized.meta.lastDecayAt, '2026-12-26T02:05:00.000Z')
} finally {
  fs.rmSync(tmpDsh, { recursive: true, force: true })
}


// 6. v0.5.7 双向物理手感
assert.equal(targetSpreadFromDrag(0), 0)
assert.equal(targetSpreadFromDrag(6), 0)
const spMid = targetSpreadFromDrag(246)
assert.ok(spMid > 0.55 && spMid < 0.72, '向右拖一段后散开度应平滑上升，实际 ' + spMid)
const spFar = targetSpreadFromDrag(760)
assert.ok(spFar >= 0.85 && spFar <= 0.96, '预览所需散开度应落在 0.85–0.95，实际 ' + spFar)
assert.ok(targetSpreadFromDrag(4000) <= 1)
assert.ok(leftDragResistance(0) === 1)
assert.ok(leftDragResistance(180) < leftDragResistance(40), '向左累积越多阻力越重')
assert.ok(leftDragResistance(800) > 0.1)

const dustBloom = createSeaDust(SEA_CONFIG.dustCount)
assert.ok(dustBloom.every((d) => d.bloomRadial >= 0.42 && d.bloomRadial <= 0.95))
assert.ok(dustBloom.every((d) => d.bloomLiftY >= -0.38 && d.bloomLiftY <= 0.38))
assert.ok(dustBloom.every((d) => d.bloomAngleOffset >= -0.16 && d.bloomAngleOffset <= 0.16))
let expanded = 0
for (const d of dustBloom) {
  const b0 = bloomedOrbit(d, 0)
  assert.equal(b0.radius, d.radius)
  assert.equal(b0.height, d.height)
  assert.equal(b0.thetaOffset, 0)
  const b1 = bloomedOrbit(d, 0.9)
  if (b1.radius > d.radius + 0.15) expanded += 1
  const p0 = projectParticle(d, 0.3, geom, 0)
  const pBase = projectOrbitPoint(d.radius, d.theta0 - 0.3, d.height, geom)
  assert.ok(Math.abs(p0.sx - pBase.sx) < 1e-9 && Math.abs(p0.sy - pBase.sy) < 1e-9, 'spread=0 必须精确还原')
}
assert.ok(expanded > dustBloom.length * 0.8, '散开后绝大多数星尘半径应明显外扩')
const starsBloom = mapMemoriesToOrbit(mk(12, "bloom"))
for (const st of starsBloom) {
  const a = projectParticle(st, 0.4, geom, 0)
  const b = projectOrbitPoint(st.radius, st.theta0 - 0.4, st.height, geom)
  assert.ok(Math.abs(a.sx - b.sx) < 1e-9 && Math.abs(a.sy - b.sy) < 1e-9)
  const opened = bloomedOrbit(st, 0.9)
  assert.ok(opened.radius > st.radius)
}
const mistBloom = createArmMist(SEA_CONFIG.mistCount)
assert.ok(mistBloom.every((m) => Number.isFinite(m.bloomRadial)))

const workbenchSrc = fs.readFileSync(path.join(root, 'src', 'workbench.js'), 'utf8')
assert.ok(workbenchSrc.includes('leftDragResistance'), '向左拖拽应有非线性阻力')
assert.ok(workbenchSrc.includes('targetSpreadFromDrag'), '向右拖拽应驱动散开')
assert.ok(workbenchSrc.includes('state.orbitAngle += BASE_ORBIT_SPEED * dt'), '按住拖拽时仍有向右水流')
assert.ok(workbenchSrc.includes('projectParticle'), '渲染应使用确定性散开投影')

// 5. 零禁忌词
const forbidden = [[0x5fb7, 0x884c], [0x5341, 0x8f74]].map((cs) => String.fromCharCode(...cs)).concat([ ...[0x714c, 0x711c, 0x71f8, 0x7199, 0x7109].map((c) => String.fromCharCode(c))])
const exts = new Set(['.js', '.mjs', '.json', '.yml', '.yaml', '.html', '.md', '.svg', '.css'])
let scanned = 0
for (const dir of [root]) {
  const walk = (d) => {
    for (const name of fs.readdirSync(d)) {
      const p = path.join(d, name)
      const st = fs.statSync(p)
      if (st.isDirectory()) { if (name !== 'node_modules') walk(p); continue }
      if (!exts.has(path.extname(name))) continue
      scanned += 1
      const txt = fs.readFileSync(p, 'utf8')
      for (const w of forbidden) assert.ok(!txt.includes(w), p + ' 含禁忌内容')
    }
  }
  walk(dir)
}

// 安装包隐私：不含演示条目
assert.ok(!clientBundle.includes('demo-front-'), 'client.js 不应含演示记忆')
assert.ok(!clientBundle.includes('demo-long-'), 'client.js 不应含演示记忆')
const routeSrc = fs.readFileSync(path.join(root, 'lib', 'kanban-route.js'), 'utf8')
assert.ok(routeSrc.includes("rest === 'memory-feed'"))
assert.ok(routeSrc.includes('dafeiyu-bg-loop.mp4'))
assert.ok(workbenchSrc.includes('occupiedSacs'), '被占用的空囊应改画成事件星')
assert.ok(workbenchSrc.includes('__DFY_WORKBOARD_PROVIDER__'), '应留出用户自己的工作看板接口')
assert.ok(workbenchSrc.includes("dataset.workboard = 'reference'"))

console.log('smoke ok: 0.5.8 user kit, empty sacs + stable occupation verified; scanned', scanned)
