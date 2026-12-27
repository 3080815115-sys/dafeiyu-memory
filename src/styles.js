/**
 * 纯粹星海 + 局部平滑放大 + 侧拉深蓝毛玻璃工作看板样式（0.5.7）。
 * 主画面保持通透：左上角极简标题，无厚重边框底盒；抽屉为深蓝星海半透明毛玻璃。
 */
const STYLE_ID = 'dafeiyu-memory-styles-v5'

const CSS = `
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
`

export function injectStyles() {
  if (typeof document === 'undefined') return () => {}
  let el = document.getElementById(STYLE_ID)
  if (!el) {
    el = document.createElement('style')
    el.id = STYLE_ID
    el.textContent = CSS
    document.head.appendChild(el)
  }
  return () => {
    const node = document.getElementById(STYLE_ID)
    if (node) node.remove()
  }
}
