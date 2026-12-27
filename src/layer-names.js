/**
 * 五层记忆脉络与多来源标识定义（0.5.4）。
 * 保持白话层名：上下文窗口、摘要层、边缘记忆、长期记忆、遗忘归档。
 */

export const LAYER_ORDER = ['front', 'recap', 'edge', 'long', 'archive']

export const LAYERS = {
  front: {
    id: 'front',
    label: '上下文窗口',
    short: '上下文',
    color: '#7ef2ff',
    glow: 'rgba(126, 242, 255, 0.62)',
    armIndex: 0,
    summary: '正在聊的近期语境',
  },
  recap: {
    id: 'recap',
    label: '摘要层',
    short: '摘要',
    color: '#9ec5ff',
    glow: 'rgba(158, 197, 255, 0.58)',
    armIndex: 1,
    summary: '压缩提炼的阶段要点',
  },
  edge: {
    id: 'edge',
    label: '边缘记忆',
    short: '边缘',
    color: '#cba8ff',
    glow: 'rgba(203, 168, 255, 0.58)',
    armIndex: 2,
    summary: '待沉淀的边缘印象',
  },
  long: {
    id: 'long',
    label: '长期记忆',
    short: '长期记忆',
    color: '#ffd98a',
    glow: 'rgba(255, 217, 138, 0.62)',
    armIndex: 3,
    summary: '稳定记住的核心偏好',
  },
  archive: {
    id: 'archive',
    label: '遗忘归档',
    short: '遗忘归档',
    color: '#9bb4d4',
    glow: 'rgba(155, 180, 212, 0.48)',
    armIndex: 1,
    summary: '淡出归档的历史片段',
  },
}

export const SOURCE_ORDER = ['all', 'qq', 'pet', 'phone']

export const SOURCES = {
  all: {
    id: 'all',
    label: '全部来源',
    short: '全部',
    color: '#c8e4ff',
    desc: '展示全部来源汇入的记忆星群',
  },
  qq: {
    id: 'qq',
    label: 'QQ 对话记忆',
    short: 'QQ 对话',
    color: '#6ce2ff',
    desc: '来自 QQ 聊天与私聊/群聊沉淀的记忆',
  },
  pet: {
    id: 'pet',
    label: '桌宠实时陪伴',
    short: '桌宠陪伴',
    color: '#cfa0ff',
    desc: '桌宠语音对话归档与桌面看屏观察',
  },
  phone: {
    id: 'phone',
    label: '手机自由探索',
    short: '手机探索',
    color: '#ffcf70',
    desc: '专用手机刷视频小笔记、种草本及汇入共用记忆的条目',
  },
}

export function mapRawLayerToBucket(layer) {
  if (!layer) return 'edge'
  const raw = String(layer).toLowerCase()
  if (raw === 'front' || raw === 'prefrontal' || raw === 'context') return 'front'
  if (raw === 'recap' || raw === 'hippocampus-cortex' || raw === 'summary') return 'recap'
  if (raw === 'edge' || raw === 'working' || raw === 'note') return 'edge'
  if (
    raw === 'long' ||
    raw === 'neocortex-diary' ||
    raw === 'neocortex-profile' ||
    raw === 'neocortex-source' ||
    raw === 'amygdala' ||
    raw === 'source'
  ) {
    return 'long'
  }
  if (raw === 'archive' || raw === 'archived' || raw === 'forgotten') return 'archive'
  return 'edge'
}
