/**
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
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client-entry.js
var client_entry_exports = {};
__export(client_entry_exports, {
  createClient: () => createClient,
  inject: () => inject
});
module.exports = __toCommonJS(client_entry_exports);

// src/layer-names.js
var LAYER_ORDER = ["front", "recap", "edge", "long", "archive"];
var LAYERS = {
  front: {
    id: "front",
    label: "上下文窗口",
    short: "上下文",
    color: "#7ef2ff",
    glow: "rgba(126, 242, 255, 0.62)",
    armIndex: 0,
    summary: "正在聊的近期语境"
  },
  recap: {
    id: "recap",
    label: "摘要层",
    short: "摘要",
    color: "#9ec5ff",
    glow: "rgba(158, 197, 255, 0.58)",
    armIndex: 1,
    summary: "压缩提炼的阶段要点"
  },
  edge: {
    id: "edge",
    label: "边缘记忆",
    short: "边缘",
    color: "#cba8ff",
    glow: "rgba(203, 168, 255, 0.58)",
    armIndex: 2,
    summary: "待沉淀的边缘印象"
  },
  long: {
    id: "long",
    label: "长期记忆",
    short: "长期记忆",
    color: "#ffd98a",
    glow: "rgba(255, 217, 138, 0.62)",
    armIndex: 3,
    summary: "稳定记住的核心偏好"
  },
  archive: {
    id: "archive",
    label: "遗忘归档",
    short: "遗忘归档",
    color: "#9bb4d4",
    glow: "rgba(155, 180, 212, 0.48)",
    armIndex: 1,
    summary: "淡出归档的历史片段"
  }
};
var SOURCE_ORDER = ["all", "qq", "pet", "phone"];
var SOURCES = {
  all: {
    id: "all",
    label: "全部来源",
    short: "全部",
    color: "#c8e4ff",
    desc: "展示全部来源汇入的记忆星群"
  },
  qq: {
    id: "qq",
    label: "QQ 对话记忆",
    short: "QQ 对话",
    color: "#6ce2ff",
    desc: "来自 QQ 聊天与私聊/群聊沉淀的记忆"
  },
  pet: {
    id: "pet",
    label: "桌宠实时陪伴",
    short: "桌宠陪伴",
    color: "#cfa0ff",
    desc: "桌宠语音对话归档与桌面看屏观察"
  },
  phone: {
    id: "phone",
    label: "手机自由探索",
    short: "手机探索",
    color: "#ffcf70",
    desc: "专用手机刷视频小笔记、种草本及汇入共用记忆的条目"
  }
};
function mapRawLayerToBucket(layer) {
  if (!layer) return "edge";
  const raw = String(layer).toLowerCase();
  if (raw === "front" || raw === "prefrontal" || raw === "context") return "front";
  if (raw === "recap" || raw === "hippocampus-cortex" || raw === "summary") return "recap";
  if (raw === "edge" || raw === "working" || raw === "note") return "edge";
  if (raw === "long" || raw === "neocortex-diary" || raw === "neocortex-profile" || raw === "neocortex-source" || raw === "amygdala" || raw === "source") {
    return "long";
  }
  if (raw === "archive" || raw === "archived" || raw === "forgotten") return "archive";
  return "edge";
}

// src/env-assets.js
function mountPrefix() {
  if (typeof document === "undefined" || !document.baseURI) return "";
  try {
    const u = new URL(document.baseURI);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    const p = u.pathname.replace(/\/[^/]*\.html?$/i, "").replace(/\/+$/, "");
    return p;
  } catch {
    return "";
  }
}
function isStandalonePreview() {
  if (typeof window === "undefined") return false;
  const href = String(window.location && window.location.href || "");
  return /preview\.html(?:[?#]|$)/i.test(href) || window.location.protocol === "file:";
}
function getBgMediaCandidates() {
  const prefix = mountPrefix();
  if (isStandalonePreview()) {
    return {
      video: ["./assets/bg/dafeiyu-bg-loop.mp4"],
      poster: ["./assets/bg/dafeiyu-bg-poster.jpg"]
    };
  }
  return {
    video: [
      prefix + "/dafeiyu-memory/assets/bg/dafeiyu-bg-loop.mp4",
      prefix + "/dafeiyu-memory/assets/bg/dafeiyu-bg-loop.mp4",
      "./assets/bg/dafeiyu-bg-loop.mp4"
    ],
    poster: [
      prefix + "/dafeiyu-memory/assets/bg/dafeiyu-bg-poster.jpg",
      prefix + "/dafeiyu-memory/assets/bg/dafeiyu-bg-poster.jpg",
      "./assets/bg/dafeiyu-bg-poster.jpg"
    ]
  };
}

// src/host-data.js
function mountPrefix2() {
  if (typeof document === "undefined" || !document.baseURI) return "";
  try {
    const u = new URL(document.baseURI);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    return u.pathname.replace(/\/[^/]*\.html?$/i, "").replace(/\/+$/, "");
  } catch {
    return "";
  }
}
function formatShanghaiTime(iso) {
  if (!iso) return "未知时间";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return String(iso);
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(new Date(t)) + "（UTC+8）";
}
function formatShortShanghai(iso) {
  if (!iso) return "暂无记录";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return String(iso);
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(new Date(t));
}
function formatMonthDayShanghai(iso) {
  if (!iso) return "";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const parts = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date(t));
  const m = parts.find((p) => p.type === "month")?.value || "";
  const d = parts.find((p) => p.type === "day")?.value || "";
  return m && d ? `${m}.${d}` : "";
}
function classifySource(item) {
  const bag = [
    item.source,
    item.sourceType,
    item.channel,
    item.platform,
    item.origin,
    item.kind,
    item.category,
    item._phoneBucket,
    item.scopeKey,
    item.scopeKind,
    item.title,
    Array.isArray(item.tags) ? item.tags.join(" ") : ""
  ].filter(Boolean).join(" ").toLowerCase();
  if (bag.includes("phone") || bag.includes("phone-note") || bag.includes("browsingnotes") || bag.includes("wishlist") || bag.includes("zhongcao") || bag.includes("种草") || bag.includes("小笔记") || bag.includes("刷视频") || bag.includes("douyin") || bag.includes("xiaohongshu") || bag.includes("bilibili-phone") || bag.includes("手机探索")) {
    const merged = Boolean(item.merged || item.syncedToMemory || bag.includes("汇入") || bag.includes("merged"));
    const isWishlist = bag.includes("wishlist") || bag.includes("种草") || bag.includes("zhongcao");
    const subLabel = merged ? "汇入共用记忆" : isWishlist ? "种草本" : "刷视频小笔记";
    return { source: "phone", sourceSub: subLabel };
  }
  if (bag.includes("screen") || bag.includes("看屏") || bag.includes("screen-watch") || bag.includes("desktop-watch")) {
    return { source: "pet", sourceSub: "看屏观察" };
  }
  if (bag.includes("pet") || bag.includes("voice") || bag.includes("桌宠") || bag.includes("语音") || bag.includes("live-pet") || bag.includes("companion")) {
    return { source: "pet", sourceSub: "语音对话归档" };
  }
  if (bag.includes("qq") || bag.includes("onebot") || bag.includes("napcat") || bag.includes("private") || bag.includes("group")) {
    return { source: "qq", sourceSub: bag.includes("group") ? "QQ 群聊" : "QQ 对话" };
  }
  return { source: "qq", sourceSub: "QQ 对话" };
}
function clampHeat(val, fallback = 0.55) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  if (n > 1 && n <= 100) return Math.max(0.05, Math.min(1, n / 100));
  return Math.max(0.05, Math.min(1, n));
}
function normalizeDedupeKey(title, text) {
  const clean = (s) => String(s || "").toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "").trim();
  const t = clean(title);
  const b = clean(text).slice(0, 48);
  return t ? `${t}::${b.slice(0, 24)}` : b;
}
function normalizeMemoryItem(raw, idx) {
  const layer = mapRawLayerToBucket(raw.layer || raw.bucket);
  const { source, sourceSub } = classifySource(raw);
  const text = String(raw.text || raw.content || raw.summary || raw.note || "").trim();
  const title = String(raw.title || text.slice(0, 18) || "未命名记忆").trim();
  const updatedAt = raw.updatedAt || raw.savedAt || raw.createdAt || raw.ts || "";
  const heat = clampHeat(raw.heat ?? raw.strength ?? raw.importance ?? raw.score, layer === "archive" ? 0.2 : 0.65);
  const tags = Array.isArray(raw.tags) ? raw.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 6) : [];
  return {
    id: String(raw.id || `mem-${layer}-${idx}`),
    layer,
    rawLayer: String(raw.layer || layer),
    source,
    sourceSub,
    title,
    shortDate: formatMonthDayShanghai(updatedAt),
    text: text || title,
    heat,
    protected: Boolean(raw.protected || raw.pinned || raw.locked),
    status: raw.protected ? "长期锁定" : layer === "archive" ? "自然降温归档" : "活跃记忆",
    updatedAt,
    updatedAtDisplay: formatShanghaiTime(updatedAt),
    tags
  };
}
function flattenPhoneNotesInput(phoneNotes) {
  if (!phoneNotes) return [];
  if (Array.isArray(phoneNotes)) return phoneNotes;
  if (typeof phoneNotes !== "object") return [];
  const list = [];
  if (Array.isArray(phoneNotes.browsingNotes)) {
    for (const n of phoneNotes.browsingNotes) {
      if (n && typeof n === "object") list.push({ ...n, category: n.category || "browsingNotes", _phoneBucket: "browsingNotes" });
    }
  }
  if (Array.isArray(phoneNotes.wishlist)) {
    for (const n of phoneNotes.wishlist) {
      if (n && typeof n === "object") list.push({ ...n, category: n.category || "wishlist", _phoneBucket: "wishlist" });
    }
  }
  if (list.length > 0) return list;
  if (Array.isArray(phoneNotes.notes)) return phoneNotes.notes;
  if (Array.isArray(phoneNotes.items)) return phoneNotes.items;
  return [];
}
function normalizePhoneNote(raw, idx) {
  const isWishlist = raw._phoneBucket === "wishlist" || String(raw.category || raw.kind || raw.type || "").toLowerCase().includes("wish") || String(raw.category || raw.kind || "").includes("种草");
  const merged = Boolean(raw.merged || raw.syncedToMemory || raw.importedToMemory);
  const text = String(raw.note || raw.summary || raw.text || raw.content || raw.reason || "").trim();
  const title = String(raw.title || raw.name || raw.item || text.slice(0, 18) || "手机探索笔记").trim();
  const updatedAt = raw.updatedAt || raw.savedAt || raw.createdAt || raw.ts || "";
  const tags = [
    isWishlist ? "种草本" : "刷视频小笔记",
    ...merged ? ["已汇入共用记忆"] : [],
    ...Array.isArray(raw.tags) ? raw.tags.map((t) => String(t)) : []
  ].slice(0, 6);
  return {
    id: String(raw.id || `phone-note-${idx}`),
    layer: merged ? "long" : "edge",
    rawLayer: merged ? "phone-merged" : isWishlist ? "phone-wishlist" : "phone-browsing",
    source: "phone",
    sourceSub: merged ? "汇入共用记忆" : isWishlist ? "种草本" : "刷视频小笔记",
    title,
    shortDate: formatMonthDayShanghai(updatedAt),
    text: text || title,
    heat: clampHeat(raw.heat ?? raw.importance, merged ? 0.78 : 0.62),
    protected: false,
    status: merged ? "已汇入共用记忆" : isWishlist ? "种草本待分享" : "手机探索沉淀",
    updatedAt,
    updatedAtDisplay: formatShanghaiTime(updatedAt),
    tags
  };
}
function buildMaintenanceMeta(meta, connected) {
  const lastDecayAt = meta && (meta.lastDecayAt || meta.lastMaintenanceAt || meta.updatedAt) || null;
  const now = Date.now();
  const ts = lastDecayAt ? Date.parse(lastDecayAt) : NaN;
  const ageHours = Number.isFinite(ts) ? Math.max(0, (now - ts) / 36e5) : null;
  let state = "standby";
  let label = "每日整理 · 待机";
  if (Number.isFinite(ageHours)) {
    if (ageHours <= 36) {
      state = "ok";
      label = "每日整理 · 正常";
    } else {
      state = "stale";
      label = "每日整理 · 待巡检";
    }
  } else if (!connected) {
    state = "ok";
    label = "每日整理 · 正常";
  }
  return {
    state,
    label,
    lastDecayAt,
    lastDecayShort: lastDecayAt ? formatShortShanghai(lastDecayAt) : "暂无记录",
    lastDecayFull: lastDecayAt ? formatShanghaiTime(lastDecayAt) : "尚未记录最近一次每日整理",
    relationshipLock: meta && meta.relationshipLock || "爸爸（核心关系锁）",
    dreamEnabled: Boolean(meta && meta.dreamEnabled)
  };
}
var EMPTY_MEMORY_FEED = (() => {
  const countsByLayer = Object.fromEntries(LAYER_ORDER.map((k) => [k, 0]));
  return {
    mode: "empty",
    modeLabel: "",
    connected: false,
    meta: buildMaintenanceMeta(null, false),
    items: [],
    isFallbackItems: false,
    countsByLayer
  };
})();
function isSystemSeededItem(raw) {
  return Boolean(raw && raw.kind === "relationship-lock");
}
function normalizeFeedPayload(payload) {
  if (!payload || typeof payload !== "object") return EMPTY_MEMORY_FEED;
  const items = [];
  const seenIds = /* @__PURE__ */ new Set();
  const seenKeys = /* @__PURE__ */ new Set();
  const tryPush = (item) => {
    if (!item) return;
    const contentKey = normalizeDedupeKey(item.title, item.text);
    if (seenIds.has(item.id)) return;
    if (contentKey && seenKeys.has(contentKey)) return;
    seenIds.add(item.id);
    if (contentKey) seenKeys.add(contentKey);
    items.push(item);
  };
  const rawMems = Array.isArray(payload.memoryItems) ? payload.memoryItems : [];
  rawMems.forEach((raw, idx) => {
    if (isSystemSeededItem(raw)) return;
    tryPush(normalizeMemoryItem(raw, idx));
  });
  const rawPhone = flattenPhoneNotesInput(payload.phoneNotes);
  rawPhone.forEach((raw, idx) => {
    tryPush(normalizePhoneNote(raw, idx));
  });
  if (!items.length && payload.buckets && typeof payload.buckets === "object") {
    for (const [bucketKey, list] of Object.entries(payload.buckets)) {
      if (!Array.isArray(list)) continue;
      list.forEach((card, idx) => {
        const lineText = Array.isArray(card.lines) ? card.lines.map((l) => l && l.text).filter(Boolean).join("\n") : "";
        if (isSystemSeededItem(card)) return;
        tryPush(normalizeMemoryItem({
          ...card,
          layer: card.layer || bucketKey,
          text: lineText || card.text || card.summary || card.title
        }, idx));
      });
    }
  }
  items.sort((a, b) => b.heat - a.heat || String(b.updatedAt).localeCompare(String(a.updatedAt)));
  const countsByLayer = Object.fromEntries(LAYER_ORDER.map((k) => [k, 0]));
  for (const it of items) {
    countsByLayer[it.layer] = (countsByLayer[it.layer] || 0) + 1;
  }
  return {
    mode: payload.connected ? "live" : "demo",
    modeLabel: payload.connected ? "宿主实时" : "离线预览",
    connected: Boolean(payload.connected),
    meta: buildMaintenanceMeta(payload.meta, Boolean(payload.connected)),
    items,
    isFallbackItems: false,
    countsByLayer
  };
}
async function fetchMemoryFeed() {
  if (typeof fetch !== "function") return EMPTY_MEMORY_FEED;
  if (typeof window !== "undefined" && window.__DFY_PREVIEW_FEED__) {
    return normalizeFeedPayload(window.__DFY_PREVIEW_FEED__);
  }
  const prefix = mountPrefix2();
  const urls = [
    prefix + "/dafeiyu-memory/memory-feed",
    prefix + "/dafeiyu-memory/kanban-snapshot"
  ];
  for (const url of urls) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" }, cache: "no-store" });
      if (!res.ok) continue;
      const json = await res.json();
      if (json && (json.status === "ok" || json.connected || Array.isArray(json.memoryItems) || json.buckets)) {
        const normalized = normalizeFeedPayload(json);
        if (normalized.connected || url.endsWith("/dafeiyu-memory/memory-feed")) return normalized;
      }
    } catch {
    }
  }
  return EMPTY_MEMORY_FEED;
}

// src/sacs.js
var SAC_COUNT = 5500;
var SAC_STORE_KEY = "dafeiyu-memory:star-sacs:v1";
function hashString(str) {
  let h = 2166136261;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function eventOrder(item) {
  const t = Date.parse(item && (item.createdAt || item.updatedAt) || "");
  return Number.isFinite(t) ? t : Number.POSITIVE_INFINITY;
}
function assignSacs(items, previous = {}, sacCount = SAC_COUNT) {
  const list = (Array.isArray(items) ? items : []).filter((it) => it && it.id != null);
  const ids = [];
  const seen = /* @__PURE__ */ new Set();
  for (const it of list) {
    const id = String(it.id);
    if (!seen.has(id)) {
      seen.add(id);
      ids.push(id);
    }
  }
  const assignment = {};
  const occupied = /* @__PURE__ */ new Set();
  for (const id of ids) {
    const slot = previous ? previous[id] : void 0;
    if (Number.isInteger(slot) && slot >= 0 && slot < sacCount && !occupied.has(slot)) {
      assignment[id] = slot;
      occupied.add(slot);
    }
  }
  const byId = new Map(list.map((it) => [String(it.id), it]));
  const pending = ids.filter((id) => assignment[id] === void 0).sort((a, b) => {
    const d = eventOrder(byId.get(a)) - eventOrder(byId.get(b));
    if (d !== 0 && Number.isFinite(d)) return d;
    return a.localeCompare(b, "zh-CN", { numeric: true });
  });
  const overflow = [];
  for (const id of pending) {
    if (occupied.size >= sacCount) {
      overflow.push(id);
      continue;
    }
    let slot = hashString(id) % sacCount;
    let guard = 0;
    while (occupied.has(slot) && guard < sacCount) {
      slot = (slot + 1) % sacCount;
      guard += 1;
    }
    assignment[id] = slot;
    occupied.add(slot);
  }
  return { assignment, overflow, occupied };
}
function loadSacRecord(storage) {
  try {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!store) return {};
    const raw = store.getItem(SAC_STORE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}
function saveSacRecord(assignment, storage) {
  try {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!store) return false;
    store.setItem(SAC_STORE_KEY, JSON.stringify(assignment || {}));
    return true;
  } catch {
    return false;
  }
}

// src/galaxy.js
var CAMERA_CONFIG = {
  minScale: 1,
  maxScale: 2.8,
  clickZoomScale: 2.1,
  zoomedThreshold: 1.05,
  zoomedLabelCount: 11,
  springOmega: 6.6
};
var BASE_ORBIT_SPEED = 0.052;
var FOCUS_ORBIT_FACTOR = 0.1;
var ORBIT_RELEASE_DECAY = 2.4;
function stepCriticalSpring(pos, vel, target, dt, omega = CAMERA_CONFIG.springOmega) {
  const t = Math.max(0, Math.min(0.05, Number(dt) || 0));
  const x = pos - target;
  const b = vel + omega * x;
  const e = Math.exp(-omega * t);
  return {
    pos: target + (x + b * t) * e,
    vel: (b - omega * (x + b * t)) * e
  };
}
function decayOrbitVelocity(velocity, target, dt, decayRate = ORBIT_RELEASE_DECAY) {
  const t = Math.max(0, Math.min(0.05, Number(dt) || 0));
  return velocity + (target - velocity) * (1 - Math.exp(-t * decayRate));
}
function dragPixelsToOrbitDelta(dx, radiusPx) {
  const r = Math.max(80, Number(radiusPx) || 320);
  return (Number(dx) || 0) / r;
}
function clampCameraPan(scale, panX, panY, width, height) {
  const s = Math.max(CAMERA_CONFIG.minScale, Math.min(CAMERA_CONFIG.maxScale, Number(scale) || 1));
  if (s <= 1.0005) return { scale: 1, panX: 0, panY: 0 };
  const minX = width * (1 - s);
  const minY = height * (1 - s);
  return {
    scale: s,
    panX: Math.max(minX, Math.min(0, Number(panX) || 0)),
    panY: Math.max(minY, Math.min(0, Number(panY) || 0))
  };
}
function worldToScreen(wx, wy, camera) {
  const s = camera && camera.scale ? camera.scale : 1;
  const px = camera && camera.panX ? camera.panX : 0;
  const py = camera && camera.panY ? camera.panY : 0;
  return { sx: wx * s + px, sy: wy * s + py };
}
function screenToWorld(sx, sy, camera) {
  const s = camera && camera.scale ? camera.scale : 1;
  const px = camera && camera.panX ? camera.panX : 0;
  const py = camera && camera.panY ? camera.panY : 0;
  return { wx: (sx - px) / s, wy: (sy - py) / s };
}
var BLOOM_DRAG_THRESHOLD = 6;
var BLOOM_DRAG_SCALE = 240;
function targetSpreadFromDrag(totalDx, threshold = BLOOM_DRAG_THRESHOLD) {
  const x = Math.max(0, (Number(totalDx) || 0) - threshold);
  return Math.min(1, 1 - Math.exp(-x / BLOOM_DRAG_SCALE));
}
function leftDragResistance(leftAccumPx) {
  const a = Math.max(0, Number(leftAccumPx) || 0);
  return 1 / (1 + a / 170);
}
function bloomSeed(n) {
  return mulberry32(n >>> 0 ^ 2654435769);
}
function attachBloomParams(p, seed) {
  const rand = bloomSeed(seed);
  const outer = Math.min(1, Math.max(0, p.radius));
  let bloomRadial = (0.94 - outer * 0.48) * (0.92 + rand() * 0.08);
  bloomRadial = Math.max(0.42, Math.min(0.95, bloomRadial));
  p.bloomRadial = bloomRadial;
  p.bloomLiftY = (rand() * 2 - 1) * 0.38;
  p.bloomAngleOffset = (rand() * 2 - 1) * 0.16;
  return p;
}
function bloomedOrbit(p, spread) {
  const s = Math.max(0, Math.min(1, Number(spread) || 0));
  if (s === 0) return { radius: p.radius, thetaOffset: 0, height: p.height };
  const innerBoost = 0.62 + 0.55 * (1 - Math.min(1, p.radius));
  return {
    radius: p.radius + (p.bloomRadial || 0) * s * innerBoost,
    thetaOffset: (p.bloomAngleOffset || 0) * s,
    height: p.height + (p.bloomLiftY || 0) * s
  };
}
function projectParticle(p, orbit, geom, spread) {
  const b = bloomedOrbit(p, spread);
  return projectOrbitPoint(b.radius, p.theta0 - orbit + b.thetaOffset, b.height, geom);
}
var SEA_CONFIG = {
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
  defaultLabelCount: 5
};
var CHARACTER_ZONES = {
  head: { cx: 0.495, cy: 0.262, rx: 0.05, ry: 0.078 },
  hair: { cx: 0.5, cy: 0.36, rx: 0.112, ry: 0.12 },
  torso: { cx: 0.498, cy: 0.47, rx: 0.07, ry: 0.12 },
  tail: { cx: 0.598, cy: 0.515, rx: 0.062, ry: 0.135 },
  dress: { cx: 0.502, cy: 0.68, rx: 0.108, ry: 0.165 }
};
function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function gaussianRand(rand) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
function hashString2(str) {
  let h = 2166136261;
  const s = String(str || "");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function getSeaGeometry(width, height) {
  const w = Math.max(320, Number(width) || 1440);
  const h = Math.max(320, Number(height) || 900);
  const tilt = SEA_CONFIG.tiltDeg * Math.PI / 180;
  const roll = SEA_CONFIG.rollDeg * Math.PI / 180;
  const R = Math.min(w * 0.45, h * 0.72);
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
    fov: R * 3
  };
}
function projectOrbitPoint(radius, theta, height, geom) {
  const rad = radius * geom.R;
  const x3 = rad * Math.cos(theta);
  const z3 = rad * Math.sin(theta);
  const y3 = height * geom.R;
  const yTilt = y3 * geom.sinTilt + z3 * geom.cosTilt;
  const zCam = z3 * geom.sinTilt - y3 * geom.cosTilt;
  const xRoll = x3 * geom.cosRoll - yTilt * geom.sinRoll;
  const yRoll = x3 * geom.sinRoll + yTilt * geom.cosRoll;
  const denom = Math.max(geom.fov * 0.28, geom.fov - zCam);
  const persp = geom.fov / denom;
  const orbitDepth = Math.sin(theta);
  const frontness = Math.max(0, Math.min(1, (orbitDepth + 1) / 2));
  return {
    sx: geom.cx + xRoll * persp,
    sy: geom.cy + yRoll * persp,
    depth: orbitDepth,
    zCam,
    frontness,
    isFront: orbitDepth > 0,
    persp
  };
}
function spiralArmAngle(radius, armIdx) {
  const armBase = armIdx / SEA_CONFIG.armCount * Math.PI * 2;
  return armBase + Math.pow(radius, 0.9) * SEA_CONFIG.spiralTwist + Math.log(1 + radius * 2.3) * 0.65;
}
function ellipseDist(nx, ny, z) {
  const dx = (nx - z.cx) / z.rx;
  const dy = (ny - z.cy) / z.ry;
  return Math.sqrt(dx * dx + dy * dy);
}
function getCharacterOcclusion(nx, ny, depth) {
  const Z = CHARACTER_ZONES;
  const soft = (z, inner, outer) => smoothstep(inner, outer, ellipseDist(nx, ny, z));
  if (depth <= 0) {
    const m = soft(Z.head, 0.9, 1.25) * soft(Z.hair, 0.86, 1.22) * soft(Z.torso, 0.9, 1.25) * soft(Z.tail, 0.86, 1.2) * soft(Z.dress, 0.88, 1.2);
    return 0.05 + 0.95 * m;
  }
  const face = 0.08 + 0.92 * soft(Z.head, 0.95, 1.8);
  const hairCore = { cx: 0.5, cy: 0.35, rx: 0.085, ry: 0.1 };
  const chest = { cx: 0.498, cy: 0.455, rx: 0.05, ry: 0.075 };
  const hair = 0.42 + 0.58 * soft(hairCore, 0.7, 1.5);
  const torso = 0.45 + 0.55 * soft(chest, 0.7, 1.6);
  return face * hair * torso;
}
function isInsideCharacterLabelZone(nx, ny) {
  const zones = [
    { cx: 0.495, cy: 0.27, rx: 0.085, ry: 0.115 },
    { cx: 0.5, cy: 0.37, rx: 0.135, ry: 0.14 },
    { cx: 0.498, cy: 0.48, rx: 0.095, ry: 0.14 },
    { cx: 0.598, cy: 0.515, rx: 0.08, ry: 0.15 },
    { cx: 0.502, cy: 0.68, rx: 0.125, ry: 0.18 }
  ];
  return zones.some((z) => ellipseDist(nx, ny, z) < 1);
}
var DUST_PALETTE = [
  { core: "#ffffff", mid: "rgba(255,255,255,0.8)", edge: "rgba(210,238,255,0)" },
  { core: "#eaf6ff", mid: "rgba(200,232,255,0.72)", edge: "rgba(150,210,255,0)" },
  { core: "#cfeeff", mid: "rgba(140,208,255,0.66)", edge: "rgba(100,180,255,0)" }
];
function createSeaDust(count = SEA_CONFIG.dustCount) {
  const rand = mulberry32(20261228);
  const arms = SEA_CONFIG.armCount;
  const out = new Array(count);
  for (let i = 0; i < count; i++) {
    const arm = i % arms;
    const major = arm % 2 === 0;
    const roll0 = rand();
    const kind = roll0 < 0.86 ? "arm" : roll0 < 0.93 ? "clump" : "field";
    const u = rand();
    let radius = 0.12 + Math.pow(u, 0.78) * 0.92;
    let theta0;
    let ridge = 1;
    if (kind === "arm" || kind === "clump") {
      const spread = (major ? 0.085 : 0.12) + radius * (major ? 0.11 : 0.15);
      let gss = gaussianRand(rand) * spread;
      if (kind === "clump") gss *= 0.45;
      const filament = Math.sin(radius * 17 + arm * 1.9) * 0.028;
      theta0 = spiralArmAngle(radius, arm) + gss + filament;
      ridge = Math.exp(-(gss * gss) / (2 * spread * spread));
      if (kind === "clump") ridge = Math.min(1.25, ridge + 0.25);
    } else {
      theta0 = rand() * Math.PI * 2;
      ridge = 0.18;
    }
    const thickness = (0.012 + (1 - Math.min(1, radius)) * 0.02) * (kind === "field" ? 1.8 : 1);
    const height = gaussianRand(rand) * thickness;
    const sparkle = rand() < 0.07;
    const size = sparkle ? 1.8 + rand() * 0.4 : 1 + Math.pow(rand(), 1.2) * 0.8;
    const c = rand();
    const spriteIdx = c < 0.42 ? 0 : c < 0.76 ? 1 : 2;
    const innerFade = smoothstep(0.1, 0.24, radius);
    const outerFade = 1 - smoothstep(0.88, 1.06, radius);
    const armGain = major ? 1 : 0.78;
    const baseAlpha = Math.min(1, (0.34 + ridge * 0.62 + (sparkle ? 0.15 : 0)) * armGain * innerFade * outerFade);
    out[i] = attachBloomParams({
      radius,
      theta0,
      height,
      size,
      spriteIdx,
      baseAlpha,
      arm,
      twPhase: rand() * Math.PI * 2,
      twSpeed: 0.6 + rand() * 1.3
    }, 20903 + i * 17);
  }
  return out;
}
function createArmMist(count = SEA_CONFIG.mistCount) {
  const rand = mulberry32(20261229);
  const arms = SEA_CONFIG.armCount;
  const out = new Array(count);
  for (let i = 0; i < count; i++) {
    const arm = i % arms;
    const major = arm % 2 === 0;
    const t = (Math.floor(i / arms) + 0.5) / (count / arms);
    const radius = 0.18 + t * 0.8;
    const theta0 = spiralArmAngle(radius, arm) + (rand() - 0.5) * 0.06;
    const fade = smoothstep(0.16, 0.3, radius) * (1 - smoothstep(0.84, 1, radius));
    out[i] = attachBloomParams({
      radius,
      theta0,
      height: 0,
      radiusPx: 18 + rand() * 16,
      alpha: (major ? 0.07 : 0.045) * fade,
      tint: major ? 1 : 2
    }, 25272 + i * 31);
  }
  return out;
}
var LAYER_TINT = {
  front: 0,
  recap: 1,
  edge: 2,
  long: 3,
  archive: 4
};
function mapMemoriesToOrbit(items) {
  const list = Array.isArray(items) ? items : [];
  const n = list.length;
  const ordered = list.slice().sort((a, b) => String(a.id).localeCompare(String(b.id), "zh-CN", { numeric: true }));
  const arms = SEA_CONFIG.armCount;
  return ordered.map((item, idx) => {
    const rand = mulberry32(hashString2(item.id) ^ 5370531);
    const arm = idx % arms;
    const rank = Math.floor(idx / arms);
    const perArm = Math.max(1, Math.ceil(n / arms));
    const t = perArm <= 1 ? 0.5 : (rank + 0.5) / perArm;
    const radius = 0.34 + t * 0.64 + (rand() - 0.5) * 0.04;
    const theta0 = spiralArmAngle(radius, arm) + (rand() - 0.5) * 0.1;
    const height = (rand() - 0.5) * 0.02;
    const heat = Number(item.heat) || 0.5;
    return attachBloomParams({
      item,
      radius: Math.max(0.3, Math.min(1, radius)),
      theta0,
      height,
      arm,
      tint: LAYER_TINT[item.layer] ?? 1,
      size: 2.2 + heat * 1.6 + (item.layer === "archive" ? -0.3 : 0),
      pulsePhase: rand() * Math.PI * 2,
      index: idx,
      total: n
    }, (hashString2(item.id) ^ 30657) >>> 0);
  });
}
function orbitAngleToBringFront(theta0) {
  return theta0 - Math.PI / 2;
}
function pickDefaultLabels(projected, geom, opts = {}) {
  const {
    hoveredId = null,
    selectedId = null,
    maxLabels = SEA_CONFIG.defaultLabelCount,
    rightInset = 40,
    leftInset = 0,
    camera = null
  } = opts;
  const { width, height } = geom;
  const scale = camera && camera.scale ? camera.scale : 1;
  const zoomed = scale >= 1.45;
  const minDepth = zoomed ? -0.75 : 0.25;
  const padX = zoomed ? 12 : 26;
  const padY = zoomed ? 8 : 18;
  const centerScreenX = camera ? geom.cx * scale + (camera.panX || 0) : geom.cx;
  const result = /* @__PURE__ */ new Map();
  const placed = [];
  placed.push({ x1: 0, y1: 0, x2: 250, y2: 64 });
  if (scale > CAMERA_CONFIG.zoomedThreshold) {
    placed.push({ x1: width - rightInset - 170, y1: height - 66, x2: width, y2: height });
  }
  const overlaps = (a, b) => !(a.x2 + padX < b.x1 || a.x1 - padX > b.x2 || a.y2 + padY < b.y1 || a.y1 - padY > b.y2);
  const candidates = projected.filter((p) => p.visible && p.depth > minDepth).sort((a, b) => b.depth + (b.star.item.heat || 0) * 0.25 - (a.depth + (a.star.item.heat || 0) * 0.25));
  let count = 0;
  for (const p of candidates) {
    if (count >= maxLabels) break;
    const item = p.star.item;
    if (item.id === hoveredId || item.id === selectedId) continue;
    if (p.sx < 40 + leftInset || p.sx > width - rightInset - 30 || p.sy < 68 || p.sy > height - 34) continue;
    const title = item.title.length > 12 ? item.title.slice(0, 11) + "…" : item.title;
    const text = item.shortDate ? item.shortDate + " " + title : title;
    const w = text.length * 11 + 16;
    const prefSide = p.sx < centerScreenX ? "left" : "right";
    const trySides = zoomed ? [prefSide, prefSide === "left" ? "right" : "left"] : [prefSide];
    const wp = screenToWorld(p.sx, p.sy, camera);
    if (isInsideCharacterLabelZone(wp.wx / width, wp.wy / height)) continue;
    let chosen = null;
    for (const side of trySides) {
      const x1 = side === "right" ? p.sx + 9 : p.sx - 9 - w;
      const box = { x1, y1: p.sy - 10, x2: x1 + w, y2: p.sy + 10 };
      if (box.x1 < 12 || box.x2 > width - rightInset) continue;
      const mx = (box.x1 + box.x2) / 2;
      const w1 = screenToWorld(box.x1, p.sy, camera);
      const wm = screenToWorld(mx, p.sy, camera);
      const w2 = screenToWorld(box.x2, p.sy, camera);
      if (isInsideCharacterLabelZone(w1.wx / width, w1.wy / height) || isInsideCharacterLabelZone(wm.wx / width, wm.wy / height) || isInsideCharacterLabelZone(w2.wx / width, w2.wy / height)) continue;
      if (placed.some((b) => overlaps(box, b))) continue;
      chosen = { side, box };
      break;
    }
    if (!chosen) continue;
    placed.push(chosen.box);
    result.set(item.id, { side: chosen.side, text, opacity: Math.min(0.96, (zoomed ? 0.72 : 0.62) + p.frontness * 0.28) });
    count += 1;
  }
  return result;
}

// src/workbench.js
var DRAWER_WIDTH = 376;
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function createGlowSprite(core, mid, edge, size = 32) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  const half = size / 2;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, core);
  grad.addColorStop(0.22, mid);
  grad.addColorStop(0.6, edge);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}
function hexToRgba(hex, alpha) {
  const clean = String(hex || "#9ec5ff").replace("#", "");
  const n = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
  return `rgba(${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}, ${alpha})`;
}
function wrapAngle(a) {
  let x = a;
  while (x > Math.PI) x -= Math.PI * 2;
  while (x < -Math.PI) x += Math.PI * 2;
  return x;
}
function mountWorkbench(host) {
  const root = el("div", "dfyk-root");
  host.innerHTML = "";
  host.appendChild(root);
  const state = {
    feed: EMPTY_MEMORY_FEED,
    sacAssignment: {},
    sacOverflow: [],
    occupiedSacs: /* @__PURE__ */ new Set(),
    activeSource: "all",
    activeLayer: "all",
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
      targetPanY: 0
    }
  };
  const stage = el("div", "dfyk-stage");
  const bgLayer = el("div", "dfyk-bg-layer");
  const media = getBgMediaCandidates();
  const posterFallback = el("img", "dfyk-bg-poster-fallback");
  posterFallback.alt = "";
  let posterIdx = 0;
  posterFallback.src = media.poster[posterIdx];
  posterFallback.addEventListener("error", () => {
    posterIdx += 1;
    if (posterIdx < media.poster.length) posterFallback.src = media.poster[posterIdx];
  });
  const video = el("video", "dfyk-bg-video");
  video.autoplay = true;
  video.loop = true;
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("autoplay", "");
  video.setAttribute("loop", "");
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.poster = media.poster[0];
  let videoIdx = 0;
  video.src = media.video[videoIdx];
  video.addEventListener("error", () => {
    videoIdx += 1;
    if (videoIdx < media.video.length) {
      video.src = media.video[videoIdx];
      video.load();
    }
  });
  video.addEventListener("canplay", () => {
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(() => {
    });
  });
  bgLayer.appendChild(posterFallback);
  bgLayer.appendChild(video);
  stage.appendChild(bgLayer);
  const canvas = document.createElement("canvas");
  canvas.className = "dfyk-sea-canvas";
  const ctx2d = canvas.getContext("2d");
  stage.appendChild(canvas);
  root.appendChild(stage);
  root.appendChild(el("div", "dfyk-bg-edge-glow"));
  const labelsLayer = el("div", "dfyk-labels-layer");
  root.appendChild(labelsLayer);
  const title = el("div", "dfyk-title");
  const titleMain = el("span", "dfyk-title-main", "大肥鱼 · 记忆星海");
  const titleCount = el("span", "dfyk-title-count", "");
  const titleMode = el("span", "dfyk-title-mode", "");
  title.appendChild(titleMain);
  title.appendChild(titleCount);
  title.appendChild(titleMode);
  root.appendChild(title);
  const handle = el("button", "dfyk-drawer-handle");
  handle.type = "button";
  handle.setAttribute("aria-label", "打开工作看板");
  handle.innerHTML = '<svg class="dfyk-handle-icon" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.6" fill="none" stroke="rgba(170,220,255,0.8)" stroke-width="0.8"/><ellipse cx="6" cy="6" rx="2" ry="4.6" fill="none" stroke="rgba(170,220,255,0.45)" stroke-width="0.6"/><circle cx="6" cy="1.4" r="0.9" fill="#eaf6ff"/></svg>';
  handle.appendChild(el("span", "dfyk-handle-text", "工作看板"));
  root.appendChild(handle);
  const drawer = el("aside", "dfyk-drawer");
  drawer.setAttribute("aria-label", "记忆工作看板");
  drawer.dataset.workboard = "reference";
  drawer.dataset.workboardStatus = "appearance-locked-content-reference";
  const workboardReferenceNodes = [];
  const workboardSlot = el("div", "dfyk-workboard-user-slot");
  workboardSlot.hidden = true;
  const drawerHead = el("div", "dfyk-drawer-head");
  drawerHead.appendChild(el("div", "dfyk-drawer-title", "记忆工作看板"));
  const maint = el("div", "dfyk-maint");
  const maintDot = el("span", "dfyk-maint-dot");
  const maintText = el("span", "", "");
  maint.appendChild(maintDot);
  maint.appendChild(maintText);
  drawerHead.appendChild(maint);
  const drawerClose = el("button", "dfyk-drawer-close", "›");
  drawerClose.type = "button";
  drawerClose.setAttribute("aria-label", "收起工作看板");
  drawerHead.appendChild(drawerClose);
  drawer.appendChild(drawerHead);
  drawer.appendChild(el("div", "dfyk-section-label", "五层记忆脉络"));
  const layerList = el("div", "dfyk-layer-list");
  drawer.appendChild(layerList);
  const srcLabel = el("div", "dfyk-section-label", "记忆来源");
  srcLabel.style.marginTop = "12px";
  drawer.appendChild(srcLabel);
  const sourceRow = el("div", "dfyk-source-row");
  drawer.appendChild(sourceRow);
  const listHead = el("div", "dfyk-list-head");
  const listLabel = el("div", "dfyk-section-label", "记忆清单");
  const listCount = el("div", "dfyk-section-label", "");
  listHead.appendChild(listLabel);
  listHead.appendChild(listCount);
  drawer.appendChild(listHead);
  const memList = el("div", "dfyk-mem-list");
  drawer.appendChild(memList);
  drawer.appendChild(workboardSlot);
  root.appendChild(drawer);
  function workboardProvider() {
    const p = typeof window !== "undefined" ? window.__DFY_WORKBOARD_PROVIDER__ : null;
    return p && typeof p.render === "function" ? p : null;
  }
  function applyWorkboardProvider() {
    const provider = workboardProvider();
    if (!workboardReferenceNodes.length) {
      for (const node of Array.from(drawer.children)) {
        if (node !== drawerHead && node !== workboardSlot) workboardReferenceNodes.push(node);
      }
    }
    if (!provider) {
      drawer.dataset.workboard = "reference";
      workboardSlot.hidden = true;
      for (const node of workboardReferenceNodes) node.hidden = false;
      return;
    }
    drawer.dataset.workboard = "user";
    for (const node of workboardReferenceNodes) node.hidden = true;
    workboardSlot.hidden = false;
    try {
      provider.render(workboardSlot, {
        items: state.feed.items.slice(),
        meta: state.feed.meta,
        focusMemory: (id) => focusMemoryEvent(id, { bringFront: true })
      });
    } catch (err) {
      console.warn("[dafeiyu-memory] 用户工作看板渲染失败，保留参考看板", err);
      drawer.dataset.workboard = "reference";
      workboardSlot.hidden = true;
      for (const node of workboardReferenceNodes) node.hidden = false;
    }
  }
  const resetZoomBtn = el("button", "dfyk-reset-zoom");
  resetZoomBtn.type = "button";
  resetZoomBtn.setAttribute("aria-label", "还原全貌");
  resetZoomBtn.appendChild(el("span", "dfyk-reset-zoom-dot"));
  const resetZoomText = el("span", "dfyk-reset-zoom-text", "还原全貌");
  resetZoomBtn.appendChild(resetZoomText);
  resetZoomBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    restoreOverview();
  });
  root.appendChild(resetZoomBtn);
  const detailCard = el("aside", "dfyk-detail-card side-right");
  detailCard.setAttribute("aria-live", "polite");
  root.appendChild(detailCard);
  const dust = createSeaDust(SEA_CONFIG.dustCount);
  const mist = createArmMist(SEA_CONFIG.mistCount);
  const dustSprites = DUST_PALETTE.map((p) => createGlowSprite(p.core, p.mid, p.edge, 20));
  const mistSprites = DUST_PALETTE.map((p) => createGlowSprite(p.core, p.mid, p.edge, 64));
  const whiteSprite = createGlowSprite("#ffffff", "rgba(255,255,255,0.9)", "rgba(220,242,255,0)", 32);
  const layerSprites = {};
  for (const id of LAYER_ORDER) {
    const col = LAYERS[id].color;
    layerSprites[id] = createGlowSprite("#ffffff", hexToRgba(col, 0.62), hexToRgba(col, 0), 48);
  }
  let viewportW = root.clientWidth || 1440;
  let viewportH = root.clientHeight || 900;
  let geom = getSeaGeometry(viewportW, viewportH);
  function isZoomed() {
    const cam = state.camera;
    return cam.scale > CAMERA_CONFIG.zoomedThreshold || cam.targetScale > CAMERA_CONFIG.zoomedThreshold;
  }
  let rootLeft = 0;
  let rootTop = 0;
  let lastStageTransform = "";
  let lastResetRight = null;
  let lastResetText = "";
  let focusSide = null;
  function cacheRootRect() {
    const rect = root.getBoundingClientRect();
    rootLeft = rect.left;
    rootTop = rect.top;
  }
  function pointerScreen(clientX, clientY) {
    return { x: clientX - rootLeft, y: clientY - rootTop };
  }
  function applyCameraTransform() {
    const cam = state.camera;
    const clamped = clampCameraPan(cam.scale, cam.panX, cam.panY, viewportW, viewportH);
    cam.scale = clamped.scale;
    cam.panX = clamped.panX;
    cam.panY = clamped.panY;
    const next = cam.scale <= 1.0005 && Math.abs(cam.panX) < 0.05 && Math.abs(cam.panY) < 0.05 ? "translate3d(0px, 0px, 0) scale(1)" : "translate3d(" + cam.panX.toFixed(3) + "px, " + cam.panY.toFixed(3) + "px, 0) scale(" + cam.scale.toFixed(5) + ")";
    if (next !== lastStageTransform) {
      stage.style.transform = next;
      lastStageTransform = next;
    }
    const zoomed = isZoomed();
    canvas.classList.toggle("is-zoomed", zoomed);
    resetZoomBtn.classList.toggle("is-visible", zoomed);
    const right = state.drawerOpen ? drawerWidthPx() + 22 + "px" : "";
    if (right !== lastResetRight) {
      resetZoomBtn.style.right = right;
      lastResetRight = right;
    }
    if (zoomed) {
      const displayScale = Math.max(cam.scale, cam.targetScale);
      const text = displayScale.toFixed(1) + "× · 还原全貌";
      if (text !== lastResetText) {
        resetZoomText.textContent = text;
        lastResetText = text;
      }
    }
  }
  function detailSideForStar(starScreenX) {
    if (state.drawerOpen) return "left";
    return starScreenX < viewportW * 0.5 ? "right" : "left";
  }
  function focusAnchor(side) {
    const usableW = state.drawerOpen ? viewportW - drawerWidthPx() : viewportW;
    const x = side === "right" ? usableW * 0.36 : usableW * 0.64;
    return { x, y: viewportH * 0.5 };
  }
  function worldOfStar(id) {
    const star = state.stars.find((s) => s.item.id === id);
    if (!star) return null;
    const pt = projectOrbitPoint(star.radius, star.theta0 - state.orbitAngle, star.height, geom);
    return { wx: pt.sx, wy: pt.sy, depth: pt.depth };
  }
  function updateFollowTarget() {
    const cam = state.camera;
    if (!state.followId || cam.targetScale <= CAMERA_CONFIG.zoomedThreshold) return;
    const wp = worldOfStar(state.followId);
    if (!wp) return;
    const side = focusSide || "right";
    const anchor = focusAnchor(side);
    const rawPanX = anchor.x - wp.wx * cam.targetScale;
    const rawPanY = anchor.y - wp.wy * cam.targetScale;
    const clamped = clampCameraPan(cam.targetScale, rawPanX, rawPanY, viewportW, viewportH);
    cam.targetPanX = clamped.panX;
    cam.targetPanY = clamped.panY;
  }
  function focusMemoryEvent(id, opts = {}) {
    if (!id) return;
    state.selectedId = id;
    state.followId = id;
    state.focusTarget = null;
    if (opts.bringFront) {
      const star = state.stars.find((s) => s.item.id === id);
      if (star) {
        const proj = projectOrbitPoint(star.radius, star.theta0 - state.orbitAngle, star.height, geom);
        if (proj.depth < 0.15) state.focusTarget = orbitAngleToBringFront(star.theta0);
      }
    }
    const cam = state.camera;
    const wp = worldOfStar(id);
    const current = wp ? worldToScreen(wp.wx, wp.wy, cam) : { sx: viewportW * 0.5 };
    focusSide = detailSideForStar(current.sx);
    cam.targetScale = Math.min(CAMERA_CONFIG.maxScale, Math.max(cam.targetScale, CAMERA_CONFIG.clickZoomScale));
    updateFollowTarget();
    renderDetailCard();
    renderDrawer();
  }
  function zoomAtCursor(cursorX, cursorY, nextScale) {
    const cam = state.camera;
    if (!isZoomed() && cam.targetScale <= CAMERA_CONFIG.zoomedThreshold) return;
    const clampedScale = Math.max(CAMERA_CONFIG.minScale, Math.min(CAMERA_CONFIG.maxScale, nextScale));
    if (clampedScale < 1.02) {
      restoreOverview();
      return;
    }
    state.followId = null;
    const wpt = screenToWorld(cursorX, cursorY, cam);
    const rawPanX = cursorX - wpt.wx * clampedScale;
    const rawPanY = cursorY - wpt.wy * clampedScale;
    const clamped = clampCameraPan(clampedScale, rawPanX, rawPanY, viewportW, viewportH);
    cam.targetScale = clamped.scale;
    cam.targetPanX = clamped.panX;
    cam.targetPanY = clamped.panY;
  }
  function resetZoom(immediate = false) {
    const cam = state.camera;
    state.followId = null;
    focusSide = null;
    cam.targetScale = 1;
    cam.targetPanX = 0;
    cam.targetPanY = 0;
    if (immediate) {
      cam.scale = 1;
      cam.panX = 0;
      cam.panY = 0;
      cam.vScale = 0;
      cam.vPanX = 0;
      cam.vPanY = 0;
    }
  }
  function restoreOverview(immediate = false) {
    if (state.selectedId) {
      state.selectedId = null;
      renderDetailCard();
      renderDrawer();
    }
    resetZoom(immediate);
  }
  function resizeCanvas() {
    viewportW = Math.max(320, root.clientWidth || 1440);
    viewportH = Math.max(320, root.clientHeight || 900);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(viewportW * dpr);
    canvas.height = Math.round(viewportH * dpr);
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    cacheRootRect();
    geom = getSeaGeometry(viewportW, viewportH);
    const tc = clampCameraPan(state.camera.targetScale, state.camera.targetPanX, state.camera.targetPanY, viewportW, viewportH);
    state.camera.targetScale = tc.scale;
    state.camera.targetPanX = tc.panX;
    state.camera.targetPanY = tc.panY;
    applyCameraTransform();
  }
  const labelDom = /* @__PURE__ */ new Map();
  function isMatched(item) {
    if (state.activeSource !== "all" && item.source !== state.activeSource) return false;
    if (state.activeLayer !== "all" && item.layer !== state.activeLayer) return false;
    return true;
  }
  function hasFilter() {
    return state.activeSource !== "all" || state.activeLayer !== "all";
  }
  function rebuildStars() {
    const items = Array.isArray(state.feed.items) ? state.feed.items : [];
    const previous = Object.assign({}, loadSacRecord(), state.sacAssignment || {});
    const { assignment, overflow, occupied } = assignSacs(items, previous, Math.min(SAC_COUNT, dust.length));
    state.sacAssignment = assignment;
    state.sacOverflow = overflow;
    state.occupiedSacs = occupied;
    saveSacRecord(assignment);
    const byId = new Map(items.map((it) => [String(it.id), it]));
    const stars = [];
    for (const [id, slot] of Object.entries(assignment)) {
      const item = byId.get(id);
      const d = dust[slot];
      if (!item || !d) continue;
      const heat = Number(item.heat) || 0.5;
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
        size: 2.2 + heat * 1.6 + (item.layer === "archive" ? -0.3 : 0),
        pulsePhase: hashString(id) % 6283 / 1e3
      });
    }
    if (overflow.length) {
      const extra = mapMemoriesToOrbit(overflow.map((id) => byId.get(id)).filter(Boolean));
      for (const st of extra) stars.push(Object.assign(st, { sacIndex: null, overflow: true }));
    }
    state.stars = stars;
    labelsLayer.innerHTML = "";
    labelDom.clear();
    for (const star of state.stars) {
      const item = star.item;
      const layerDef = LAYERS[item.layer] || LAYERS.edge;
      const btn = el("button", "dfyk-star-label is-hidden");
      btn.type = "button";
      btn.dataset.id = item.id;
      btn.style.setProperty("--dfyk-layer-glow", layerDef.glow);
      if (item.shortDate) btn.appendChild(el("span", "dfyk-star-label-date", item.shortDate));
      const t = item.title.length > 12 ? item.title.slice(0, 11) + "…" : item.title;
      btn.appendChild(el("span", "dfyk-star-label-text", t));
      btn.addEventListener("mouseenter", () => {
        state.hoveredId = item.id;
      });
      btn.addEventListener("mouseleave", () => {
        if (state.hoveredId === item.id) state.hoveredId = null;
      });
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (suppressNextClick) {
          suppressNextClick = false;
          return;
        }
        focusMemoryEvent(item.id);
      });
      labelsLayer.appendChild(btn);
      labelDom.set(item.id, btn);
    }
  }
  function drawerWidthPx() {
    return Math.min(DRAWER_WIDTH, viewportW * 0.3);
  }
  function renderDetailCard() {
    if (!state.selectedId) {
      detailCard.classList.remove("is-open");
      return;
    }
    const star = state.stars.find((s) => s.item.id === state.selectedId);
    if (!star) {
      state.selectedId = null;
      detailCard.classList.remove("is-open");
      return;
    }
    const item = star.item;
    const proj = state.projected.find((p) => p.star.item.id === item.id);
    const onLeft = proj ? proj.sx < viewportW * 0.5 : true;
    const side = focusSide || (state.drawerOpen ? "left" : onLeft ? "right" : "left");
    detailCard.classList.toggle("side-right", side === "right");
    detailCard.classList.toggle("side-left", side === "left");
    detailCard.style.right = side === "right" && state.drawerOpen ? drawerWidthPx() + 22 + "px" : "";
    detailCard.classList.add("is-open");
    detailCard.innerHTML = "";
    const layerDef = LAYERS[item.layer] || LAYERS.edge;
    const srcDef = SOURCES[item.source] || SOURCES.qq;
    const head = el("div", "dfyk-detail-head");
    const badges = el("div", "dfyk-detail-badges");
    const lb = el("span", "dfyk-badge");
    const ld = el("span", "dfyk-pill-dot");
    ld.style.background = layerDef.color;
    ld.style.boxShadow = "0 0 6px " + layerDef.color;
    lb.appendChild(ld);
    lb.appendChild(el("span", "", layerDef.label));
    badges.appendChild(lb);
    const sb = el("span", "dfyk-badge");
    const sd = el("span", "dfyk-pill-dot");
    sd.style.background = srcDef.color;
    sb.appendChild(sd);
    sb.appendChild(el("span", "", item.sourceSub && item.sourceSub !== srcDef.short ? srcDef.short + " · " + item.sourceSub : srcDef.short));
    badges.appendChild(sb);
    const closeBtn = el("button", "dfyk-close-btn", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "关闭详情");
    closeBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      selectMemory(null);
    });
    head.appendChild(badges);
    head.appendChild(closeBtn);
    detailCard.appendChild(head);
    detailCard.appendChild(el("h3", "dfyk-detail-title", item.title));
    detailCard.appendChild(el("p", "dfyk-detail-body", item.text));
    const metrics = el("div", "dfyk-detail-metrics");
    const mTime = el("div");
    mTime.appendChild(el("span", "dfyk-metric-label", "记录时间"));
    mTime.appendChild(el("span", "dfyk-metric-val", item.updatedAtDisplay));
    metrics.appendChild(mTime);
    const mHeat = el("div");
    mHeat.appendChild(el("span", "dfyk-metric-label", "记忆热度"));
    const track = el("div", "dfyk-heat-track");
    const bar = el("div", "dfyk-heat-bar");
    const fill = el("div", "dfyk-heat-fill");
    fill.style.width = Math.round(item.heat * 100) + "%";
    bar.appendChild(fill);
    track.appendChild(bar);
    track.appendChild(el("span", "dfyk-metric-val", Math.round(item.heat * 100) + "%"));
    mHeat.appendChild(track);
    metrics.appendChild(mHeat);
    const mStatus = el("div");
    mStatus.appendChild(el("span", "dfyk-metric-label", "保存状态"));
    mStatus.appendChild(el("span", "dfyk-metric-val", item.status));
    metrics.appendChild(mStatus);
    const mSource = el("div");
    mSource.appendChild(el("span", "dfyk-metric-label", "记忆来源"));
    mSource.appendChild(el("span", "dfyk-metric-val", srcDef.label));
    metrics.appendChild(mSource);
    detailCard.appendChild(metrics);
    if (item.tags && item.tags.length) {
      const tags = el("div", "dfyk-detail-tags");
      for (const t of item.tags) tags.appendChild(el("span", "dfyk-tag", "#" + t));
      detailCard.appendChild(tags);
    }
  }
  function selectMemory(id, opts = {}) {
    state.selectedId = id || null;
    if (state.selectedId && opts.bringFront) {
      const star = state.stars.find((s) => s.item.id === state.selectedId);
      if (star) {
        const proj = projectOrbitPoint(star.radius, star.theta0 - state.orbitAngle, star.height, geom);
        if (proj.depth < 0.15) state.focusTarget = orbitAngleToBringFront(star.theta0);
      }
    }
    renderDetailCard();
    renderDrawer();
  }
  function setDrawer(open) {
    state.drawerOpen = Boolean(open);
    drawer.classList.toggle("is-open", state.drawerOpen);
    handle.classList.toggle("is-hidden", state.drawerOpen);
    applyCameraTransform();
    if (state.selectedId) renderDetailCard();
  }
  function renderTitle() {
    titleCount.textContent = state.feed.items.length + " 条记忆";
    titleMode.textContent = state.feed.connected ? "" : "离线预览";
  }
  function renderDrawer() {
    const items = state.feed.items;
    const meta = state.feed.meta || {};
    maintDot.className = "dfyk-maint-dot" + (meta.state === "stale" ? " is-stale" : meta.state === "standby" ? " is-standby" : "");
    maintText.textContent = (meta.label || "每日整理") + " " + (meta.lastDecayShort || "");
    maint.title = meta.lastDecayFull || "";
    if (workboardProvider()) {
      applyWorkboardProvider();
      return;
    }
    applyWorkboardProvider();
    layerList.innerHTML = "";
    const layerRows = [{ id: "all", short: "全部", summary: "五层记忆的完整星海", color: "#cfe6ff" }].concat(
      LAYER_ORDER.map((id) => LAYERS[id])
    );
    for (const def of layerRows) {
      const count = items.filter((it) => {
        if (state.activeSource !== "all" && it.source !== state.activeSource) return false;
        return def.id === "all" || it.layer === def.id;
      }).length;
      const row = el("button", "dfyk-layer-row" + (state.activeLayer === def.id ? " is-active" : ""));
      row.type = "button";
      row.dataset.layer = def.id;
      const dot = el("span", "dfyk-layer-dot");
      dot.style.background = def.color;
      dot.style.boxShadow = "0 0 7px " + def.color;
      row.appendChild(dot);
      row.appendChild(el("span", "dfyk-layer-name", def.short));
      row.appendChild(el("span", "dfyk-layer-desc", def.summary));
      row.appendChild(el("span", "dfyk-layer-count", String(count)));
      row.addEventListener("click", (ev) => {
        ev.stopPropagation();
        state.activeLayer = def.id !== "all" && state.activeLayer === def.id ? "all" : def.id;
        dropSelectionIfFiltered();
        renderDrawer();
      });
      layerList.appendChild(row);
    }
    sourceRow.innerHTML = "";
    for (const srcId of SOURCE_ORDER) {
      const def = SOURCES[srcId];
      const count = items.filter((it) => {
        if (state.activeLayer !== "all" && it.layer !== state.activeLayer) return false;
        return srcId === "all" || it.source === srcId;
      }).length;
      const chip = el("button", "dfyk-source-chip" + (state.activeSource === srcId ? " is-active" : ""));
      chip.type = "button";
      chip.dataset.source = srcId;
      chip.title = def.desc;
      chip.appendChild(el("span", "", def.short));
      chip.appendChild(el("span", "dfyk-chip-count", String(count)));
      chip.addEventListener("click", (ev) => {
        ev.stopPropagation();
        state.activeSource = srcId;
        dropSelectionIfFiltered();
        renderDrawer();
      });
      sourceRow.appendChild(chip);
    }
    const matched = items.filter(isMatched).slice().sort((a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0));
    listCount.textContent = matched.length + " 条";
    memList.innerHTML = "";
    if (!matched.length) {
      memList.appendChild(el("div", "dfyk-list-empty", "当前筛选下暂无记忆"));
      return;
    }
    for (const item of matched) {
      const layerDef = LAYERS[item.layer] || LAYERS.edge;
      const srcDef = SOURCES[item.source] || SOURCES.qq;
      const row = el("button", "dfyk-mem-item" + (state.selectedId === item.id ? " is-selected" : ""));
      row.type = "button";
      row.dataset.id = item.id;
      const dot = el("span", "dfyk-mem-dot");
      dot.style.background = layerDef.color;
      dot.style.boxShadow = "0 0 6px " + layerDef.color;
      row.appendChild(dot);
      const body = el("div");
      const top = el("div", "dfyk-mem-top");
      top.appendChild(el("span", "dfyk-mem-date", item.shortDate || ""));
      top.appendChild(el("span", "dfyk-mem-title", item.title));
      top.appendChild(el("span", "dfyk-mem-src", srcDef.short));
      body.appendChild(top);
      body.appendChild(el("div", "dfyk-mem-sum", item.text));
      row.appendChild(body);
      row.addEventListener("click", (ev) => {
        ev.stopPropagation();
        focusMemoryEvent(item.id, { bringFront: true });
      });
      memList.appendChild(row);
    }
  }
  function dropSelectionIfFiltered() {
    if (!state.selectedId) return;
    const item = state.feed.items.find((it) => it.id === state.selectedId);
    if (!item || !isMatched(item)) selectMemory(null);
  }
  function renderFrame(timeSec) {
    applyCameraTransform();
    ctx2d.clearRect(0, 0, viewportW, viewportH);
    ctx2d.globalCompositeOperation = "lighter";
    const invW = 1 / viewportW;
    const invH = 1 / viewportH;
    const orbit = state.orbitAngle;
    const cam = state.camera;
    const invCam = 1 / Math.max(1, cam.scale);
    const dustScale = Math.pow(cam.scale, 0.52) * invCam;
    const starZoomScale = Math.pow(cam.scale, 0.42) * invCam;
    for (let i = 0; i < mist.length; i++) {
      const m = mist[i];
      const p = projectParticle(m, orbit, geom, state.spread);
      const sz = m.radiusPx * 2 * p.persp * dustScale;
      if (p.sx < -sz - 40 || p.sx > viewportW + sz + 40 || p.sy < -sz - 40 || p.sy > viewportH + sz + 40) continue;
      const occ = getCharacterOcclusion(p.sx * invW, p.sy * invH, p.depth);
      if (occ < 0.03) continue;
      const a = m.alpha * 1.5 * occ * (0.55 + p.frontness * 0.6);
      if (a < 4e-3) continue;
      ctx2d.globalAlpha = a;
      ctx2d.drawImage(mistSprites[m.tint], p.sx - sz / 2, p.sy - sz / 2, sz, sz);
    }
    for (let i = 0; i < dust.length; i++) {
      if (state.occupiedSacs.has(i)) continue;
      const d = dust[i];
      const p = projectParticle(d, orbit, geom, state.spread);
      if (p.sx < -12 || p.sx > viewportW + 12 || p.sy < -12 || p.sy > viewportH + 12) continue;
      const occ = getCharacterOcclusion(p.sx * invW, p.sy * invH, p.depth);
      if (occ < 0.03) continue;
      const tw = 0.82 + 0.18 * Math.sin(timeSec * d.twSpeed + d.twPhase);
      const depthA = 0.42 + p.frontness * 0.72;
      const a = d.baseAlpha * occ * depthA * tw;
      if (a < 0.012) continue;
      const boost = d.spriteIdx === 0 ? 1.12 : 1;
      const sz = d.size * (3.4 + p.frontness * 1.8) * p.persp * dustScale;
      ctx2d.globalAlpha = Math.min(1, a * 1.35 * boost);
      ctx2d.drawImage(dustSprites[d.spriteIdx], p.sx - sz / 2, p.sy - sz / 2, sz, sz);
      const cr = d.size * (0.42 + p.frontness * 0.22) * p.persp * dustScale;
      ctx2d.globalAlpha = Math.min(1, a * 1.25);
      ctx2d.fillStyle = d.spriteIdx === 2 ? "#d8f1ff" : "#ffffff";
      ctx2d.beginPath();
      ctx2d.arc(p.sx, p.sy, cr, 0, Math.PI * 2);
      ctx2d.fill();
    }
    const projected = [];
    for (const star of state.stars) {
      const p = projectParticle(star, orbit, geom, state.spread);
      const occ = getCharacterOcclusion(p.sx * invW, p.sy * invH, p.depth);
      const sc = worldToScreen(p.sx, p.sy, cam);
      const matched = isMatched(star.item);
      const onScreen = sc.sx > -20 && sc.sx < viewportW + 20 && sc.sy > -20 && sc.sy < viewportH + 20;
      projected.push({ star, ...p, wx: p.sx, wy: p.sy, sx: sc.sx, sy: sc.sy, occ, matched, visible: matched && onScreen && occ > 0.18 });
    }
    state.projected = projected;
    const filtered = hasFilter();
    const order = projected.slice().sort((a, b) => a.depth - b.depth);
    const sacsFull = dust.length > 0 && state.occupiedSacs.size >= dust.length;
    for (const p of order) {
      const star = p.star;
      const item = star.item;
      const hovered = item.id === state.hoveredId;
      const selected = item.id === state.selectedId;
      const focused = hovered || selected;
      if (sacsFull && !star.overflow && star.sacIndex != null && !focused) {
        const d = dust[star.sacIndex];
        if (d) {
          const dp = projectParticle(d, orbit, geom, state.spread);
          if (!(dp.sx < -12 || dp.sx > viewportW + 12 || dp.sy < -12 || dp.sy > viewportH + 12)) {
            const docc = getCharacterOcclusion(dp.sx * invW, dp.sy * invH, dp.depth);
            if (docc >= 0.03) {
              const tw = 0.82 + 0.18 * Math.sin(timeSec * d.twSpeed + d.twPhase);
              const depthA = 0.42 + dp.frontness * 0.72;
              const a = d.baseAlpha * docc * depthA * tw;
              if (a >= 0.012) {
                const boost = d.spriteIdx === 0 ? 1.12 : 1;
                const sz = d.size * (3.4 + dp.frontness * 1.8) * dp.persp * dustScale;
                ctx2d.globalAlpha = Math.min(1, a * 1.35 * boost);
                ctx2d.drawImage(dustSprites[d.spriteIdx], dp.sx - sz / 2, dp.sy - sz / 2, sz, sz);
                const cr = d.size * (0.42 + dp.frontness * 0.22) * dp.persp * dustScale;
                ctx2d.globalAlpha = Math.min(1, a * 1.25);
                ctx2d.fillStyle = d.spriteIdx === 2 ? "#d8f1ff" : "#ffffff";
                ctx2d.beginPath();
                ctx2d.arc(dp.sx, dp.sy, cr, 0, Math.PI * 2);
                ctx2d.fill();
              }
            }
          }
        }
        continue;
      }
      const front = p.frontness;
      const sizeScale = (0.74 + front * 0.5) * p.persp * starZoomScale;
      const depthAlpha = 0.46 + front * 0.54;
      let alpha = depthAlpha * p.occ;
      if (!p.matched) alpha *= filtered ? 0.2 : 1;
      if (focused) alpha = Math.max(alpha, 0.85);
      if (alpha < 0.02) continue;
      const layerSprite = layerSprites[item.layer] || layerSprites.edge;
      const core = star.size * sizeScale;
      const halo = core * (focused ? 8.4 : 6.2);
      const pulse = 0.92 + 0.08 * Math.sin(timeSec * 1.6 + star.pulsePhase);
      ctx2d.globalAlpha = Math.min(1, alpha * 0.95 * pulse);
      ctx2d.drawImage(layerSprite, p.wx - halo / 2, p.wy - halo / 2, halo, halo);
      const coreSz = core * (focused ? 1.6 : 1) * 2.6;
      ctx2d.globalAlpha = Math.min(1, alpha * (0.8 + front * 0.2));
      ctx2d.drawImage(whiteSprite, p.wx - coreSz / 2, p.wy - coreSz / 2, coreSz, coreSz);
      ctx2d.globalAlpha = Math.min(1, alpha);
      ctx2d.fillStyle = "#ffffff";
      ctx2d.beginPath();
      ctx2d.arc(p.wx, p.wy, Math.max(0.7, core * (focused ? 0.62 : 0.46)), 0, Math.PI * 2);
      ctx2d.fill();
      if (focused) {
        const col = LAYERS[item.layer] && LAYERS[item.layer].color || "#9edcff";
        ctx2d.save();
        ctx2d.strokeStyle = col;
        ctx2d.globalAlpha = selected ? 0.9 : 0.7;
        ctx2d.lineWidth = invCam;
        ctx2d.beginPath();
        ctx2d.arc(p.wx, p.wy, (selected ? 13 : 11) * invCam, 0, Math.PI * 2);
        ctx2d.stroke();
        const len = (selected ? 20 : 16) * invCam;
        const gh = ctx2d.createLinearGradient(p.wx - len, p.wy, p.wx + len, p.wy);
        gh.addColorStop(0, "rgba(255,255,255,0)");
        gh.addColorStop(0.5, "rgba(255,255,255,0.95)");
        gh.addColorStop(1, "rgba(255,255,255,0)");
        ctx2d.strokeStyle = gh;
        ctx2d.beginPath();
        ctx2d.moveTo(p.wx - len, p.wy);
        ctx2d.lineTo(p.wx + len, p.wy);
        ctx2d.stroke();
        const gv = ctx2d.createLinearGradient(p.wx, p.wy - len * 0.7, p.wx, p.wy + len * 0.7);
        gv.addColorStop(0, "rgba(255,255,255,0)");
        gv.addColorStop(0.5, "rgba(255,255,255,0.85)");
        gv.addColorStop(1, "rgba(255,255,255,0)");
        ctx2d.strokeStyle = gv;
        ctx2d.beginPath();
        ctx2d.moveTo(p.wx, p.wy - len * 0.7);
        ctx2d.lineTo(p.wx, p.wy + len * 0.7);
        ctx2d.stroke();
        ctx2d.restore();
      }
    }
    ctx2d.globalAlpha = 1;
    ctx2d.globalCompositeOperation = "source-over";
    const rightInset = state.drawerOpen ? drawerWidthPx() + 12 : 44;
    const maxLabels = cam.scale >= 1.45 ? CAMERA_CONFIG.zoomedLabelCount : cam.scale >= 1.25 ? 8 : filtered ? 6 : SEA_CONFIG.defaultLabelCount;
    const defaults = pickDefaultLabels(projected, geom, {
      hoveredId: state.hoveredId,
      selectedId: state.selectedId,
      rightInset,
      maxLabels,
      camera: cam
    });
    for (const p of projected) {
      const id = p.star.item.id;
      const btn = labelDom.get(id);
      if (!btn) continue;
      const forced = id === state.hoveredId || id === state.selectedId;
      const info = defaults.get(id);
      if (!forced && !info) {
        btn.classList.add("is-hidden");
        continue;
      }
      if (forced && !p.matched) {
        btn.classList.add("is-hidden");
        continue;
      }
      btn.classList.remove("is-hidden");
      btn.classList.toggle("is-hovered", id === state.hoveredId);
      btn.classList.toggle("is-selected", id === state.selectedId);
      const centerSx = geom.cx * cam.scale + cam.panX;
      const side = info ? info.side : p.sx < centerSx ? "left" : "right";
      btn.style.opacity = forced ? "1" : info.opacity.toFixed(3);
      if (side === "right") {
        btn.style.transform = `translate3d(${(p.sx + 9).toFixed(1)}px, ${(p.sy - 9).toFixed(1)}px, 0)`;
      } else {
        btn.style.transform = `translate3d(${(p.sx - 9).toFixed(1)}px, ${(p.sy - 9).toFixed(1)}px, 0) translateX(-100%)`;
      }
    }
  }
  function hitTest(clientX, clientY) {
    const pt = pointerScreen(clientX, clientY);
    const x = pt.x;
    const y = pt.y;
    const radius = SEA_CONFIG.hitRadiusPx * Math.max(1, Math.pow(state.camera.scale, 0.35));
    let best = null;
    let bestScore = Infinity;
    for (const p of state.projected) {
      if (!p.matched || p.occ < 0.12) continue;
      const d = Math.hypot(p.sx - x, p.sy - y);
      if (d > radius) continue;
      const score = d - p.frontness * 3;
      if (score < bestScore) {
        bestScore = score;
        best = p.star.item.id;
      }
    }
    return best;
  }
  let dragState = null;
  let suppressNextClick = false;
  root.addEventListener("mousedown", (ev) => {
    if (ev.button !== 0) return;
    suppressNextClick = false;
    const t = ev.target;
    if (!(t === canvas || t === stage || t && t.closest && t.closest(".dfyk-star-label"))) return;
    if (t.closest && (t.closest(".dfyk-drawer") || t.closest(".dfyk-detail-card") || t.closest(".dfyk-reset-zoom") || t.closest(".dfyk-drawer-handle"))) return;
    dragState = {
      startX: ev.clientX,
      startY: ev.clientY,
      lastX: ev.clientX,
      lastT: performance.now(),
      moved: false,
      velocity: 0
    };
  });
  const onWindowMouseMove = (ev) => {
    if (!dragState) return;
    const dxTotal = ev.clientX - dragState.startX;
    const dyTotal = ev.clientY - dragState.startY;
    if (!dragState.moved && Math.hypot(dxTotal, dyTotal) > 6) {
      dragState.moved = true;
      canvas.classList.add("is-dragging");
      state.focusTarget = null;
    }
    if (!dragState.moved) return;
    const dx = ev.clientX - dragState.lastX;
    const now = performance.now();
    const dt = Math.max(8e-3, Math.min(0.05, (now - dragState.lastT) / 1e3));
    dragState.totalDx = dxTotal;
    const overview = !isZoomed();
    if (overview) {
      state.targetSpread = dxTotal > 6 ? targetSpreadFromDrag(dxTotal) : 0;
      if (dxTotal < -6 && dx !== 0) {
        const leftAccum = Math.max(0, -dxTotal - 6);
        const resist = leftDragResistance(leftAccum);
        const dOrbit = dragPixelsToOrbitDelta(dx, geom.R) * resist;
        state.orbitAngle += dOrbit;
        const instant = dOrbit / dt;
        dragState.velocity = dragState.velocity * 0.55 + instant * 0.45;
        state.orbitVelocity = dragState.velocity;
      }
    } else {
      const dOrbit = dragPixelsToOrbitDelta(dx, geom.R);
      state.orbitAngle += dOrbit;
      const instant = dOrbit / dt;
      dragState.velocity = dragState.velocity * 0.55 + instant * 0.45;
      state.orbitVelocity = dragState.velocity;
    }
    dragState.lastX = ev.clientX;
    dragState.lastT = now;
  };
  const onWindowMouseUp = () => {
    if (!dragState) return;
    if (dragState.moved) {
      suppressNextClick = true;
      state.orbitVelocity = dragState.velocity;
      state.targetSpread = 0;
    }
    dragState = null;
    canvas.classList.remove("is-dragging");
  };
  window.addEventListener("mousemove", onWindowMouseMove);
  window.addEventListener("mouseup", onWindowMouseUp);
  canvas.addEventListener("mousemove", (ev) => {
    if (dragState && dragState.moved) return;
    const hit = hitTest(ev.clientX, ev.clientY);
    state.hoveredId = hit;
    canvas.classList.toggle("is-pointer", Boolean(hit));
  });
  canvas.addEventListener("mouseleave", () => {
    state.hoveredId = null;
    canvas.classList.remove("is-pointer");
  });
  canvas.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    if (!isZoomed()) return;
    const pt = pointerScreen(ev.clientX, ev.clientY);
    const factor = Math.exp(-ev.deltaY * 15e-4);
    zoomAtCursor(pt.x, pt.y, state.camera.targetScale * factor);
  }, { passive: false });
  canvas.addEventListener("click", (ev) => {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    const hit = hitTest(ev.clientX, ev.clientY);
    if (hit) {
      ev.stopPropagation();
      focusMemoryEvent(hit);
      return;
    }
    if (isZoomed()) {
      restoreOverview();
      return;
    }
    if (state.selectedId) selectMemory(null);
    if (state.drawerOpen) setDrawer(false);
  });
  canvas.addEventListener("dblclick", (ev) => {
    const hit = hitTest(ev.clientX, ev.clientY);
    if (hit) return;
    if (isZoomed() || state.selectedId) {
      ev.preventDefault();
      restoreOverview();
    }
  });
  handle.addEventListener("click", (ev) => {
    ev.stopPropagation();
    setDrawer(true);
  });
  drawerClose.addEventListener("click", (ev) => {
    ev.stopPropagation();
    setDrawer(false);
  });
  drawer.addEventListener("click", (ev) => ev.stopPropagation());
  const onKeyDown = (ev) => {
    if (ev.key === "Escape") {
      if (state.selectedId) selectMemory(null);
      else if (isZoomed()) resetZoom();
      else if (state.drawerOpen) setDrawer(false);
      return;
    }
    const tag = ev.target && ev.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if ((ev.key === "b" || ev.key === "B") && !ev.metaKey && !ev.ctrlKey && !ev.altKey) {
      setDrawer(!state.drawerOpen);
    }
  };
  window.addEventListener("keydown", onKeyDown);
  let rafId = 0;
  let lastTs = 0;
  let alive = true;
  function tick(ts) {
    if (!alive) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1e3));
    lastTs = ts;
    const dragging = Boolean(dragState && dragState.moved);
    if (dragging && !isZoomed()) {
      if (!state.paused) {
        state.orbitAngle += BASE_ORBIT_SPEED * dt;
        if (!(dragState.totalDx < -6)) state.orbitVelocity = BASE_ORBIT_SPEED;
      }
    } else if (dragging) {
    } else if (state.paused) {
      state.orbitVelocity = 0;
    } else if (state.focusTarget != null) {
      const diff = wrapAngle(state.focusTarget - state.orbitAngle);
      if (Math.abs(diff) < 4e-3) {
        state.orbitAngle = state.focusTarget;
        state.focusTarget = null;
        state.orbitVelocity = BASE_ORBIT_SPEED * FOCUS_ORBIT_FACTOR;
      } else {
        const step = diff * Math.min(1, dt * 2.4);
        state.orbitAngle += step;
        state.orbitVelocity = dt > 0 ? step / dt : 0;
      }
    } else {
      let factor = 1;
      if (state.selectedId && isZoomed()) factor = FOCUS_ORBIT_FACTOR;
      else if (state.hoveredId || state.selectedId) factor = SEA_CONFIG.hoverSpeedFactor;
      const desired = BASE_ORBIT_SPEED * factor;
      state.orbitVelocity = decayOrbitVelocity(state.orbitVelocity, desired, dt);
      state.orbitAngle += state.orbitVelocity * dt;
    }
    if (isZoomed()) state.targetSpread = 0;
    const sp = stepCriticalSpring(state.spread, state.spreadVel, state.targetSpread, dt, 7.2);
    state.spread = sp.pos;
    state.spreadVel = sp.vel;
    if (Math.abs(state.targetSpread - state.spread) < 4e-4 && Math.abs(state.spreadVel) < 2e-3) {
      state.spread = state.targetSpread;
      state.spreadVel = 0;
    }
    if (state.spread < 0) state.spread = 0;
    if (state.spread > 1) state.spread = 1;
    updateFollowTarget();
    const cam = state.camera;
    const s1 = stepCriticalSpring(cam.scale, cam.vScale, cam.targetScale, dt);
    const s2 = stepCriticalSpring(cam.panX, cam.vPanX, cam.targetPanX, dt);
    const s3 = stepCriticalSpring(cam.panY, cam.vPanY, cam.targetPanY, dt);
    cam.scale = s1.pos;
    cam.vScale = s1.vel;
    cam.panX = s2.pos;
    cam.vPanX = s2.vel;
    cam.panY = s3.pos;
    cam.vPanY = s3.vel;
    if (Math.abs(cam.targetScale - cam.scale) < 6e-4 && Math.abs(cam.vScale) < 2e-3 && Math.hypot(cam.targetPanX - cam.panX, cam.targetPanY - cam.panY) < 0.2 && Math.hypot(cam.vPanX, cam.vPanY) < 0.4) {
      cam.scale = cam.targetScale;
      cam.panX = cam.targetPanX;
      cam.panY = cam.targetPanY;
      cam.vScale = 0;
      cam.vPanX = 0;
      cam.vPanY = 0;
    }
    renderFrame(ts / 1e3);
    rafId = window.requestAnimationFrame(tick);
  }
  let resizeObserver = null;
  if (typeof ResizeObserver === "function") {
    resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(root);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  renderTitle();
  renderDrawer();
  renderFrame(0);
  rafId = window.requestAnimationFrame(tick);
  let feedSignature = "";
  function feedSig(feed) {
    return (feed.items || []).map((it) => it.id + "@" + (it.updatedAt || "")).join("|") + "#" + feed.items.length;
  }
  function applyFeed(feed, force = false) {
    if (!alive || !feed) return;
    const sig = feedSig(feed);
    if (!force && sig === feedSignature && feed.connected === state.feed.connected) return;
    feedSignature = sig;
    state.feed = feed;
    rebuildStars();
    if (state.selectedId && !feed.items.some((it) => it.id === state.selectedId)) state.selectedId = null;
    renderTitle();
    renderDrawer();
    renderDetailCard();
  }
  rebuildStars();
  feedSignature = feedSig(state.feed);
  fetchMemoryFeed().then((feed) => applyFeed(feed, true));
  const pollTimer = window.setInterval(() => {
    fetchMemoryFeed().then((feed) => applyFeed(feed));
  }, 5e3);
  const previewApi = {
    selectMemory(id, bringFront = false) {
      selectMemory(id, { bringFront });
      renderFrame(performance.now() / 1e3);
      return state.selectedId;
    },
    setDrawer(open) {
      setDrawer(open);
    },
    setSource(src) {
      if (SOURCES[src]) {
        state.activeSource = src;
        dropSelectionIfFiltered();
        renderDrawer();
      }
    },
    setLayer(layer) {
      if (layer === "all" || LAYERS[layer]) {
        state.activeLayer = layer;
        dropSelectionIfFiltered();
        renderDrawer();
      }
    },
    setAngle(rad) {
      if (Number.isFinite(rad)) {
        state.focusTarget = null;
        state.orbitAngle = rad;
        renderFrame(0);
      }
    },
    pause() {
      state.paused = true;
      state.orbitVelocity = 0;
    },
    resume() {
      state.paused = false;
      state.orbitVelocity = BASE_ORBIT_SPEED;
    },
    focusMemory(id, bringFront = false) {
      focusMemoryEvent(id, { bringFront });
      return state.selectedId;
    },
    resetZoom(immediate = false) {
      resetZoom(immediate);
      renderFrame(performance.now() / 1e3);
      return previewApi.getCamera();
    },
    getCamera() {
      const c = state.camera;
      return {
        scale: c.scale,
        panX: c.panX,
        panY: c.panY,
        targetScale: c.targetScale,
        targetPanX: c.targetPanX,
        targetPanY: c.targetPanY,
        isZoomed: isZoomed()
      };
    },
    getSpread() {
      return { spread: state.spread, targetSpread: state.targetSpread, spreadVel: state.spreadVel };
    },
    getDustSample(limit = 40) {
      const n = Math.min(limit, dust.length);
      const out = [];
      for (let i = 0; i < n; i++) {
        const d = dust[i];
        const p = projectParticle(d, state.orbitAngle, geom, state.spread);
        const base = projectParticle(d, state.orbitAngle, geom, 0);
        out.push({
          radius: d.radius,
          bloomRadius: bloomedOrbit(d, state.spread).radius,
          sx: p.sx,
          sy: p.sy,
          baseSx: base.sx,
          baseSy: base.sy
        });
      }
      return out;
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
        matched: p.matched
      }));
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
        visibleLabels: [...labelDom.values()].filter((b) => !b.classList.contains("is-hidden")).length,
        camera: previewApi.getCamera()
      };
    },
    destroy() {
      alive = false;
      window.clearInterval(pollTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousemove", onWindowMouseMove);
      window.removeEventListener("mouseup", onWindowMouseUp);
      if (window.__dfykPreview === previewApi) delete window.__dfykPreview;
      root.remove();
    }
  };
  if (typeof window !== "undefined") window.__dfykPreview = previewApi;
  return previewApi;
}

// src/styles.js
var STYLE_ID = "dafeiyu-memory-styles-v5";
var CSS = `
.dfyk-root {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 540px;
  overflow: hidden;
  background: #020510;
  color: #edf5ff;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif;
  user-select: none;
  -webkit-font-smoothing: antialiased;
}
.dfyk-root * { box-sizing: border-box; }

.dfyk-stage {
  position: absolute; inset: 0; z-index: 0; overflow: hidden;
  transform-origin: 0 0;
  will-change: transform;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.dfyk-bg-layer { position: absolute; inset: 0; z-index: 0; overflow: hidden; background: #020510; }
.dfyk-bg-poster-fallback, .dfyk-bg-video {
  position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: cover; object-position: center center; pointer-events: none; display: block;
}
.dfyk-bg-video { will-change: transform; transform: translateZ(0); }
.dfyk-bg-edge-glow {
  position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background: radial-gradient(ellipse 68% 66% at 50% 50%, rgba(2,6,18,0) 0%, rgba(2,6,18,0) 70%, rgba(2,5,16,0.2) 100%);
}

.dfyk-sea-canvas { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; display: block; cursor: grab; }
.dfyk-sea-canvas.is-zoomed { cursor: grab; }
.dfyk-sea-canvas.is-dragging { cursor: grabbing !important; }
.dfyk-sea-canvas.is-pointer { cursor: pointer; }

.dfyk-labels-layer { position: absolute; inset: 0; z-index: 4; pointer-events: none; overflow: hidden; }
.dfyk-star-label {
  position: absolute; top: 0; left: 0;
  display: inline-flex; align-items: baseline; gap: 5px;
  padding: 1px 2px; border: 0; background: transparent;
  color: rgba(238, 246, 255, 0.92);
  font-family: inherit; font-size: 11.5px; line-height: 1.25; font-weight: 400;
  letter-spacing: 0.03em; white-space: nowrap;
  cursor: pointer; pointer-events: auto;
  will-change: transform, opacity;
  text-shadow: 0 1px 3px rgba(1,5,16,0.95), 0 0 8px rgba(2,8,24,0.8);
  transition: color 160ms ease;
}
.dfyk-star-label.is-hidden { opacity: 0 !important; pointer-events: none; }
.dfyk-star-label-date { color: rgba(184, 216, 250, 0.72); font-size: 10.5px; font-variant-numeric: tabular-nums; }
.dfyk-star-label.is-hovered, .dfyk-star-label.is-selected {
  color: #ffffff; font-weight: 500;
  text-shadow: 0 0 10px var(--dfyk-layer-glow, rgba(150, 220, 255, 0.8)), 0 1px 4px rgba(1,5,16,1);
}
.dfyk-star-label.is-hovered .dfyk-star-label-date, .dfyk-star-label.is-selected .dfyk-star-label-date { color: #cfeeff; }

/* 左上角极简标题：无底盒、无边框 */
.dfyk-title {
  position: absolute; top: 20px; left: 26px; z-index: 6;
  display: flex; align-items: baseline; gap: 10px;
  pointer-events: none;
  text-shadow: 0 1px 6px rgba(0, 4, 16, 0.85);
}
.dfyk-title-main { font-size: 14px; font-weight: 500; letter-spacing: 0.14em; color: rgba(236, 245, 255, 0.9); }
.dfyk-title-count { font-size: 11px; letter-spacing: 0.06em; color: rgba(176, 208, 244, 0.62); font-variant-numeric: tabular-nums; }
.dfyk-title-mode { font-size: 10.5px; letter-spacing: 0.08em; color: rgba(150, 186, 226, 0.46); }

/* 右侧拉手 */
.dfyk-drawer-handle {
  position: absolute; right: 0; top: 44%; z-index: 14;
  transform: translateY(-50%);
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  width: 32px; padding: 14px 0 16px;
  border: 1px solid rgba(165, 214, 255, 0.34); border-right: 0;
  border-radius: 12px 0 0 12px;
  background: linear-gradient(180deg, rgba(10, 22, 50, 0.5), rgba(6, 13, 32, 0.58));
  backdrop-filter: blur(16px) saturate(135%);
  -webkit-backdrop-filter: blur(16px) saturate(135%);
  box-shadow: -4px 0 18px rgba(0, 6, 20, 0.35), inset 1px 0 0 rgba(220, 240, 255, 0.08);
  color: rgba(214, 234, 255, 0.86);
  cursor: pointer; font-family: inherit;
  transition: transform 420ms cubic-bezier(.22,.8,.25,1), opacity 300ms ease, background 200ms ease;
}
.dfyk-drawer-handle:hover { background: linear-gradient(180deg, rgba(16, 34, 72, 0.62), rgba(8, 18, 42, 0.68)); color: #fff; }
.dfyk-drawer-handle.is-hidden { transform: translate(110%, -50%); opacity: 0; pointer-events: none; }
.dfyk-handle-icon { width: 12px; height: 12px; display: block; }
.dfyk-handle-text { writing-mode: vertical-rl; font-size: 11px; letter-spacing: 0.28em; }

/* 工作看板抽屉 */
.dfyk-drawer {
  position: absolute; top: 0; right: 0; bottom: 0; z-index: 16;
  width: 376px; max-width: 30%;
  display: flex; flex-direction: column;
  padding: 18px 18px 14px;
  background:
    radial-gradient(ellipse 90% 40% at 70% 0%, rgba(86, 150, 230, 0.16), rgba(86, 150, 230, 0) 70%),
    linear-gradient(180deg, rgba(6, 13, 32, 0.56), rgba(9, 18, 42, 0.66));
  backdrop-filter: blur(22px) saturate(135%);
  -webkit-backdrop-filter: blur(22px) saturate(135%);
  border-left: 1px solid rgba(155, 205, 255, 0.16);
  box-shadow: -18px 0 48px rgba(0, 4, 18, 0.38), inset 1px 0 0 rgba(230, 244, 255, 0.05);
  transform: translateX(104%);
  transition: transform 460ms cubic-bezier(.22,.8,.25,1);
  overflow: hidden;
}
.dfyk-drawer.is-open { transform: translateX(0); }
.dfyk-drawer::before {
  content: ''; position: absolute; left: 18px; right: 18px; top: 0; height: 1px;
  background: linear-gradient(90deg, rgba(150, 210, 255, 0), rgba(190, 226, 255, 0.55), rgba(255, 214, 140, 0.35), rgba(150, 210, 255, 0));
}

.dfyk-drawer-head { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
.dfyk-drawer-title { font-size: 15px; font-weight: 600; letter-spacing: 0.1em; color: #f2f8ff; flex: 0 0 auto; }
.dfyk-maint {
  margin-left: auto;
  display: inline-flex; align-items: center; gap: 6px;
  padding: 3px 9px; border-radius: 999px;
  border: 1px solid rgba(155, 205, 255, 0.18);
  background: rgba(12, 26, 56, 0.38);
  font-size: 10.5px; color: rgba(214, 232, 255, 0.86);
  font-variant-numeric: tabular-nums; white-space: nowrap;
}
.dfyk-maint-dot { width: 6px; height: 6px; border-radius: 50%; background: #4ef0a8; box-shadow: 0 0 7px rgba(78, 240, 168, 0.8); }
.dfyk-maint-dot.is-stale { background: #fbbf24; box-shadow: 0 0 7px rgba(251, 191, 36, 0.8); }
.dfyk-maint-dot.is-standby { background: #8fa7c6; box-shadow: none; }
.dfyk-drawer-close {
  width: 26px; height: 26px; border-radius: 50%; flex: 0 0 26px;
  border: 1px solid rgba(164, 206, 255, 0.2); background: rgba(10, 20, 42, 0.4);
  color: rgba(214, 232, 255, 0.85); font-size: 15px; line-height: 1; cursor: pointer;
  display: grid; place-items: center;
}
.dfyk-drawer-close:hover { background: rgba(110, 180, 255, 0.2); color: #fff; }

.dfyk-section-label { font-size: 10.5px; letter-spacing: 0.16em; color: rgba(164, 198, 236, 0.62); margin: 4px 2px 7px; }

.dfyk-layer-list { display: flex; flex-direction: column; gap: 3px; }
.dfyk-layer-row {
  display: grid; grid-template-columns: 8px 64px 1fr auto; align-items: center; gap: 9px;
  width: 100%; padding: 7px 10px; border-radius: 10px;
  border: 1px solid transparent; background: rgba(255, 255, 255, 0.025);
  color: rgba(224, 238, 255, 0.88); font-family: inherit; text-align: left; cursor: pointer;
  transition: background 160ms ease, border-color 160ms ease;
}
.dfyk-layer-row:hover { background: rgba(120, 180, 255, 0.09); }
.dfyk-layer-row.is-active { background: rgba(88, 160, 255, 0.16); border-color: rgba(150, 214, 255, 0.34); }
.dfyk-layer-dot { width: 7px; height: 7px; border-radius: 50%; }
.dfyk-layer-name { font-size: 12.5px; font-weight: 500; color: #eef6ff; }
.dfyk-layer-desc { font-size: 11px; color: rgba(176, 206, 240, 0.66); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dfyk-layer-count { font-size: 12px; color: rgba(206, 228, 255, 0.86); font-variant-numeric: tabular-nums; }

.dfyk-source-row { display: flex; gap: 6px; margin-bottom: 4px; }
.dfyk-source-chip {
  flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 5px;
  padding: 5px 6px; border-radius: 999px;
  border: 1px solid rgba(155, 205, 255, 0.14); background: rgba(255, 255, 255, 0.025);
  color: rgba(214, 232, 255, 0.8); font-size: 11px; font-family: inherit; cursor: pointer;
  transition: background 160ms ease, border-color 160ms ease;
}
.dfyk-source-chip:hover { background: rgba(120, 180, 255, 0.1); }
.dfyk-source-chip.is-active { background: rgba(88, 160, 255, 0.18); border-color: rgba(150, 214, 255, 0.38); color: #fff; }
.dfyk-source-chip .dfyk-chip-count { font-size: 10px; color: rgba(180, 210, 244, 0.66); font-variant-numeric: tabular-nums; }

.dfyk-list-head { display: flex; justify-content: space-between; align-items: baseline; margin-top: 12px; }
.dfyk-mem-list {
  flex: 1; min-height: 0; overflow-y: auto; margin-top: 4px; padding-right: 4px;
  display: flex; flex-direction: column; gap: 2px;
  scrollbar-width: thin; scrollbar-color: rgba(150, 200, 255, 0.25) transparent;
}
.dfyk-mem-item {
  display: grid; grid-template-columns: 7px 1fr; gap: 9px;
  width: 100%; padding: 8px 9px; border-radius: 10px;
  border: 1px solid transparent; background: transparent;
  color: inherit; font-family: inherit; text-align: left; cursor: pointer;
  transition: background 160ms ease, border-color 160ms ease;
}
.dfyk-mem-item:hover { background: rgba(120, 180, 255, 0.08); }
.dfyk-mem-item.is-selected { background: rgba(88, 160, 255, 0.16); border-color: rgba(150, 214, 255, 0.32); }
.dfyk-mem-dot { width: 6px; height: 6px; border-radius: 50%; margin-top: 6px; }
.dfyk-mem-top { display: flex; align-items: baseline; gap: 7px; min-width: 0; }
.dfyk-mem-date { font-size: 10.5px; color: rgba(170, 204, 240, 0.66); font-variant-numeric: tabular-nums; flex: 0 0 auto; }
.dfyk-mem-title { font-size: 12.5px; color: #eef6ff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1; min-width: 0; }
.dfyk-mem-src { font-size: 10px; color: rgba(176, 206, 240, 0.62); flex: 0 0 auto; }
.dfyk-mem-sum { margin-top: 2px; font-size: 11px; line-height: 1.45; color: rgba(184, 210, 240, 0.62); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dfyk-list-empty { padding: 18px 8px; font-size: 12px; color: rgba(184, 210, 240, 0.6); text-align: center; }

/* 详情卡 */
.dfyk-detail-card {
  position: absolute; top: 96px; z-index: 18;
  width: 324px; max-height: calc(100% - 140px);
  display: flex; flex-direction: column;
  padding: 16px 18px; border-radius: 18px;
  background: linear-gradient(180deg, rgba(6, 13, 32, 0.66), rgba(8, 17, 40, 0.74));
  border: 1px solid rgba(160, 214, 255, 0.24);
  backdrop-filter: blur(20px) saturate(135%);
  -webkit-backdrop-filter: blur(20px) saturate(135%);
  box-shadow: 0 18px 46px rgba(0, 4, 18, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.07);
  color: #edf5ff;
  opacity: 0; pointer-events: none; transform: translateY(6px);
  transition: opacity 200ms ease, transform 200ms ease, right 420ms cubic-bezier(.22,.8,.25,1);
}
.dfyk-detail-card.is-open { opacity: 1; pointer-events: auto; transform: translateY(0); }
.dfyk-detail-card.side-right { right: 26px; left: auto; }
.dfyk-detail-card.side-left { left: 26px; right: auto; }
.dfyk-detail-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.dfyk-detail-badges { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.dfyk-badge {
  display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 999px;
  font-size: 11px; font-weight: 500; background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(180, 218, 255, 0.2); color: #eef6ff;
}
.dfyk-pill-dot { width: 6px; height: 6px; border-radius: 50%; flex: 0 0 6px; }
.dfyk-close-btn {
  width: 26px; height: 26px; border-radius: 50%;
  border: 1px solid rgba(164, 206, 255, 0.2); background: rgba(10, 20, 42, 0.5);
  color: rgba(210, 230, 255, 0.85); font-size: 15px; line-height: 1; cursor: pointer;
  display: grid; place-items: center;
}
.dfyk-close-btn:hover { background: rgba(110, 180, 255, 0.22); color: #fff; }
.dfyk-detail-title { margin: 0 0 8px 0; font-size: 15.5px; line-height: 1.38; font-weight: 600; color: #f6faff; }
.dfyk-detail-body { margin: 0 0 12px 0; font-size: 13px; line-height: 1.65; color: rgba(224, 238, 255, 0.9); overflow-y: auto; user-select: text; }
.dfyk-detail-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px; padding-top: 10px; border-top: 1px solid rgba(154, 206, 255, 0.14); font-size: 11.5px; }
.dfyk-metric-label { display: block; font-size: 10.5px; color: rgba(156, 190, 230, 0.74); margin-bottom: 3px; }
.dfyk-metric-val { color: #edf5ff; font-variant-numeric: tabular-nums; }
.dfyk-heat-track { display: flex; align-items: center; gap: 7px; }
.dfyk-heat-bar { flex: 1; height: 5px; border-radius: 999px; background: rgba(140, 180, 230, 0.18); overflow: hidden; }
.dfyk-heat-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #6ce2ff, #ffd98a); }
.dfyk-detail-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 10px; }
/* 局部放大态：极简还原全貌按钮 */
.dfyk-reset-zoom {
  position: absolute; right: 26px; bottom: 24px; z-index: 12;
  display: inline-flex; align-items: center; gap: 7px;
  padding: 7px 14px; border-radius: 999px;
  border: 1px solid rgba(168, 218, 255, 0.34);
  background: linear-gradient(180deg, rgba(10, 22, 52, 0.62), rgba(6, 13, 34, 0.72));
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
  box-shadow: 0 8px 26px rgba(0, 5, 18, 0.45), inset 0 1px 0 rgba(220, 240, 255, 0.12);
  color: rgba(232, 244, 255, 0.92);
  font-family: inherit; font-size: 12px; font-weight: 400; letter-spacing: 0.06em;
  cursor: pointer;
  opacity: 0; pointer-events: none; transform: translateY(8px);
  transition: opacity 220ms ease, transform 220ms ease, right 420ms cubic-bezier(.22,.8,.25,1), background 180ms ease, border-color 180ms ease;
}
.dfyk-reset-zoom.is-visible { opacity: 1; pointer-events: auto; transform: translateY(0); }
.dfyk-reset-zoom:hover { background: linear-gradient(180deg, rgba(20, 42, 88, 0.76), rgba(10, 22, 52, 0.82)); border-color: rgba(190, 230, 255, 0.56); color: #ffffff; }
.dfyk-reset-zoom-dot { width: 6px; height: 6px; border-radius: 50%; background: #8ce4ff; box-shadow: 0 0 8px rgba(140, 228, 255, 0.85); }

.dfyk-tag { padding: 2px 7px; border-radius: 6px; font-size: 10.5px; color: rgba(190, 218, 250, 0.85); background: rgba(110, 168, 240, 0.12); border: 1px solid rgba(144, 198, 255, 0.14); }
`;
function injectStyles() {
  if (typeof document === "undefined") return () => {
  };
  let el2 = document.getElementById(STYLE_ID);
  if (!el2) {
    el2 = document.createElement("style");
    el2.id = STYLE_ID;
    el2.textContent = CSS;
    document.head.appendChild(el2);
  }
  return () => {
    const node = document.getElementById(STYLE_ID);
    if (node) node.remove();
  };
}

// src/client-entry.js
var inject = ["slots"];
var PANEL_ID = "dafeiyu-kanban";
var PACKAGE_NAME = "dafeiyu-memory";
function createClient(React) {
  const h = React.createElement;
  function Icon(props) {
    const size = props.size || 20;
    const active = !!props.active;
    return h(
      "svg",
      {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        "aria-hidden": "true"
      },
      h("circle", { cx: 9, cy: 12, r: 7, fill: active ? "#f0b445" : "#c9a24a" }),
      h("circle", { cx: 15, cy: 12, r: 7, fill: active ? "#c050d0" : "#8a4aa0" }),
      h("circle", { cx: 12, cy: 12, r: 3.2, fill: "#5ee8ff" })
    );
  }
  function Page(props) {
    const ref = React.useRef(null);
    React.useEffect(() => {
      const host = ref.current;
      if (!host) return void 0;
      const api = mountWorkbench(host, { ctx: props && props.ctx });
      return () => {
        if (api) api.destroy();
      };
    }, []);
    return h("div", {
      ref,
      className: "dfyk-page",
      style: { height: "100%", minHeight: 0, width: "100%" }
    });
  }
  function apply(ctx) {
    const slots = ctx.slots;
    ctx.effect(() => injectStyles(), PACKAGE_NAME + ":styles");
    slots.inject("sidebar.panellist", () => slots.register({
      name: "sidebar.panellist",
      id: PANEL_ID,
      order: 2,
      label: () => "记忆全貌"
    }, Icon));
    slots.inject("main", () => slots.register({
      name: "main",
      key: PANEL_ID
    }, function KanbanPage(pageProps) {
      return h(Page, Object.assign({ ctx }, pageProps || {}));
    }));
  }
  return { inject, apply };
}

    var React = require('react');
    var client = (module.exports.createClient || exports.createClient)(React);
    return { inject: client.inject, apply: client.apply };
  },
});
}
})();
