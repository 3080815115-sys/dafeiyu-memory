import { nowIso } from './ids.js'
import {
  GATES,
  VIRTUE_AXES,
  axisById,
  emptyVirtues,
  specialById,
  temperatureLabel,
} from './affect-catalog.js'

export function personKeyFrom(scope, speakerId) {
  const peer = speakerId || scope?.peerId || null
  if (scope?.scopeKind === 'c2c') return scope.scopeKey
  if (scope?.scopeKind === 'group') {
    return `${scope.scopeKey}:person:${peer || 'unknown'}`
  }
  if (peer) return `${scope?.channel || 'dsh'}:person:${peer}`
  return scope?.scopeKey || 'dsh:session:unknown'
}

export function createAccount(personKey, scope) {
  return {
    personKey,
    scopeKey: scope?.scopeKey || personKey,
    scopeKind: scope?.scopeKind || 'session',
    peerId: scope?.peerId || null,
    temperature: 3,
    temperatureTrend: 'none',
    temperatureFrozenUntil: 0,
    retreatToCalm: false,
    lastTemperatureChangeAt: null,
    specials: [],
    virtues: emptyVirtues(),
    virtueEvents: [],
    lastPortrait: '',
    updatedAt: nowIso(),
  }
}

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n))
}

function specialExpiry(def, startedAt) {
  if (def.waitForOther) return null
  if (def.kind === 'tide' && def.durationMs) return startedAt + def.durationMs
  return startedAt + GATES.maxLifetimeMs
}

export function tickAccount(account, now = Date.now()) {
  const next = structuredClone(account)
  if (next.retreatToCalm && now >= (next.temperatureFrozenUntil || 0) && next.temperature !== 3) {
    const step = next.temperature > 3 ? -1 : 1
    next.temperature = clamp(next.temperature + step, 0, 6)
    next.lastTemperatureChangeAt = new Date(now).toISOString()
    next.temperatureFrozenUntil = now + GATES.temperatureFreezeMs
    if (next.temperature === 3) {
      next.retreatToCalm = false
      next.temperatureTrend = 'none'
    }
  }

  const kept = []
  for (const item of next.specials) {
    const def = specialById(item.id)
    if (!def) continue
    const born = Date.parse(item.startedAt) || now
    const life = now - born
    if (item.chainNextId && item.chainNextAt && now >= item.chainNextAt) {
      const nxt = specialById(item.chainNextId)
      if (nxt) {
        kept.push(startSpecial(nxt, now, item.intensity))
        continue
      }
    }
    if (item.waitForOther) {
      kept.push(item)
      continue
    }
    if (item.expiresAt && now >= item.expiresAt) continue
    if (!item.waitForOther && life >= GATES.maxLifetimeMs) continue
    kept.push(item)
  }
  next.specials = kept.slice(0, 3)
  next.updatedAt = new Date(now).toISOString()
  return next
}

function startSpecial(def, now, intensity = 1) {
  return {
    id: def.id,
    label: def.label,
    kind: def.kind,
    intensity: clamp(intensity, 1, 3),
    waitForOther: Boolean(def.waitForOther),
    startedAt: new Date(now).toISOString(),
    lastTriggeredAt: new Date(now).toISOString(),
    expiresAt: specialExpiry(def, now),
    chainNextId: def.next?.id || null,
    chainNextAt: def.next ? now + def.next.afterMs : null,
  }
}

export function applyJudgment(account, judgment, speaker, now = Date.now(), options = {}) {
  let next = tickAccount(account, now)
  const fromOther = speaker === 'other'
  const notes = []
  const selfMisreadAsOther = !fromOther && Boolean(judgment?.comfortAttempt || judgment?.yelledAt || judgment?.otherChangedAttitude)

  if (fromOther && judgment?.otherChangedAttitude && next.temperatureTrend !== 'none' && next.temperature !== 3) {
    next.retreatToCalm = true
    notes.push('对方改变态度，温度轴停止递进并开始退档')
  }

  if (fromOther && judgment?.comfortAttempt) {
    const before = next.specials.length
    next.specials = next.specials.filter((item) => !item.waitForOther)
    if (next.specials.length < before) notes.push('对方开口，等回位 / 等人哄的情绪收了')
  } else if (selfMisreadAsOther) {
    notes.push('忽略「被哄到了 / 被吼到了」：这句话是她自己说的，不能当成对方在哄或在吼，以免凭空涨分或落分')
    judgment = { ...judgment, comfortAttempt: false, yelledAt: false, otherChangedAttitude: false }
  }

  if (typeof judgment?.temperature?.direction === 'string' && now >= (next.temperatureFrozenUntil || 0)) {
    const dir = judgment.temperature.direction
    let delta = 0
    if (dir === 'hotter' || dir === 'up' || dir === 'happier') delta = 1
    else if (dir === 'colder' || dir === 'down' || dir === 'angrier') delta = -1
    else if (dir === 'toward-calm') delta = next.temperature > 3 ? -1 : next.temperature < 3 ? 1 : 0
    if (delta !== 0) {
      const sameSide = (delta < 0 && next.temperature <= 3) || (delta > 0 && next.temperature >= 3) || next.temperature === 3
      if (next.retreatToCalm && ((delta < 0 && next.temperature < 3) || (delta > 0 && next.temperature > 3))) {
        notes.push('正在退档，不再往更极端走')
      } else if (sameSide || dir === 'toward-calm') {
        next.temperature = clamp(next.temperature + delta, 0, 6)
        next.temperatureTrend = delta < 0 ? 'down' : 'up'
        next.temperatureFrozenUntil = now + GATES.temperatureFreezeMs
        next.lastTemperatureChangeAt = new Date(now).toISOString()
        if (next.temperature === 3) next.temperatureTrend = 'none'
      }
    }
  } else if (typeof judgment?.temperature?.direction === 'string' && now < (next.temperatureFrozenUntil || 0)) {
    notes.push('温度轴仍在 30 分钟冻结期内，本轮不换档')
  }

  for (const change of judgment?.special || []) {
    const def = specialById(change.id)
    if (!def) {
      notes.push(`未采用未点名的特殊情绪：${change.id}`)
      continue
    }
    const existing = next.specials.find((item) => item.id === def.id)
    if (change.action === 'clear' && existing) {
      next.specials = next.specials.filter((item) => item.id !== def.id)
      continue
    }
    if (existing) {
      const last = Date.parse(existing.lastTriggeredAt) || 0
      if (now - last < GATES.noExtendMs) {
        existing.intensity = clamp((existing.intensity || 1) + 1, 1, 3)
        existing.lastTriggeredAt = new Date(now).toISOString()
        notes.push(`${def.label} 只加浓、不续命（10 分钟闸）`)
      } else {
        existing.intensity = clamp((existing.intensity || 1) + 1, 1, 3)
        existing.lastTriggeredAt = new Date(now).toISOString()
        const born = Date.parse(existing.startedAt) || now
        if (!existing.waitForOther && born + GATES.maxLifetimeMs <= now) {
          next.specials = next.specials.filter((item) => item.id !== def.id)
          notes.push(`${def.label} 已到 3 小时总寿命，再触发也不续`)
        }
      }
      continue
    }
    if (next.specials.length >= 3) {
      notes.push(`${def.label} 未挂上：特殊情绪最多同时 3 个`)
      continue
    }
    next.specials.push(startSpecial(def, now))
  }

  if (selfMisreadAsOther) {
    notes.push('她自己说的话不按「被吼到了」改旧品格结构')
  }

  // 旧品格结构系统：代码保留，默认暂不实施。options.virtueEnabled === true 才加减轴；不接到多巴胺/杏仁核。
  const virtueEnabled = options.virtueEnabled === true
  const virtueChanges = (!virtueEnabled || selfMisreadAsOther) ? [] : (judgment?.virtue || [])
  if (!virtueEnabled && Array.isArray(judgment?.virtue) && judgment.virtue.length) {
    notes.push('旧品格结构暂不实施：本轮旧品格结构加减已忽略')
  }
  for (const change of virtueChanges) {
    const axis = axisById(change.axisId)
    if (!axis) {
      notes.push(`未采用未知旧品格结构轴：${change.axisId}`)
      continue
    }
    let delta = Number(change.delta) || 0
    delta = clamp(delta, -GATES.virtuePerEvent, GATES.virtuePerEvent)
    if (delta === 0) continue
    const allowed = remainingVirtueBudget(next, axis.id, now)
    if (allowed === 0) {
      notes.push(`${axis.virtue} 轴已触变化上限，本轮不加`)
      continue
    }
    delta = delta > 0 ? Math.min(delta, allowed) : Math.max(delta, -allowed)
    next.virtues[axis.id] = clamp((next.virtues[axis.id] || 0) + delta, -10, 10)
    next.virtueEvents.push({ axisId: axis.id, delta, at: new Date(now).toISOString() })
  }

  next.updatedAt = new Date(now).toISOString()
  return { account: next, notes }
}

export function remainingVirtueBudget(account, axisId, now = Date.now()) {
  const dayStart = startOfShanghaiDay(now)
  const windowStart = now - GATES.virtueWindowMs
  let windowSum = 0
  let daySum = 0
  for (const event of account.virtueEvents || []) {
    if (event.axisId !== axisId) continue
    const at = Date.parse(event.at)
    if (!Number.isFinite(at)) continue
    if (at >= windowStart) windowSum += Math.abs(event.delta)
    if (at >= dayStart) daySum += Math.abs(event.delta)
  }
  return Math.max(0, Math.min(
    GATES.virtuePerEvent,
    GATES.virtuePerWindow - windowSum,
    GATES.virtuePerDay - daySum,
  ))
}

export function startOfShanghaiDay(now) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(now))
  const get = (type) => parts.find((part) => part.type === type)?.value
  return Date.parse(`${get('year')}-${get('month')}-${get('day')}T00:00:00+08:00`)
}

export function renderPortrait(account, options = {}) {
  // 画面用词是「主场 / 拉扯 / 旁边杵着」。派题曾写成「主角」，这里按画面用「主场」。
  // 旧品格结构暂不实施时不把旧品格结构轴写进「此刻的样子」。
  const temp = temperatureLabel(account.temperature)
  const specials = account.specials || []
  const virtueEnabled = options.virtueEnabled === true
  const poles = virtueEnabled ? VIRTUE_AXES.map((axis) => {
    const value = account.virtues?.[axis.id] || 0
    if (value === 0) return null
    const label = value > 0 ? axis.virtue : (axis.viceObscured ? '未看清（以无字开头）' : axis.vice)
    return { axis, value: Math.abs(value), label, obscured: value < 0 && axis.viceObscured }
  }).filter(Boolean).sort((a, b) => b.value - a.value) : []

  const leadSpecial = specials.slice().sort((a, b) => (b.intensity || 1) - (a.intensity || 1))[0]
  const leadPole = poles[0]
  const pullPole = poles[1]
  const sidePoles = poles.slice(2, 4)

  const lines = []
  if (leadSpecial) {
    lines.push(`主场是「${leadSpecial.label}」，心情大致是${temp}。按这种味道自己组织这一句，不要背固定台词，也不要报数字。`)
  } else if (leadPole && !leadPole.obscured) {
    lines.push(`主场是「${leadPole.label}」（${leadPole.axis.occasion}会这样做），心情大致是${temp}。`)
  } else {
    lines.push(`主场先是这一刻的心情：${temp}。没有特别挂着的味道。`)
  }

  if (pullPole && !pullPole.obscured) {
    lines.push(`拉扯着的是「${pullPole.label}」：想一套、做一套，人会自相矛盾，不必把话说圆。`)
  } else if (leadPole && leadSpecial && !leadPole.obscured) {
    lines.push(`拉扯着的是「${leadPole.label}」，可以和主场不一致。`)
  } else {
    lines.push('拉扯可以有，人会自相矛盾：想一套、做一套，这才是真的。')
  }

  if (specials.length > 1) {
    const rest = specials.filter((item) => item !== leadSpecial).map((item) => item.label)
    lines.push(`还叠着${rest.join('、')}，可以同时在，但不要一起抢话。`)
  }

  const sideNames = sidePoles.filter((item) => !item.obscured).map((item) => item.label)
  if (sideNames.length > 0) {
    lines.push(`旁边杵着${sideNames.join('、')}——在场，但这会儿没上台。`)
  } else if (lines.length < 3) {
    lines.push('旁边可以有没上台的倾向，先按主场组织这一句，不要列清单、不要报内部数值。')
  }

  return lines.slice(0, 5).join('\n')
}

export function summarizeAffect(account, options = {}) {
  const virtueEnabled = options.virtueEnabled === true
  return {
    temperature: account.temperature,
    temperatureLabel: temperatureLabel(account.temperature),
    specials: (account.specials || []).map((item) => ({
      id: item.id,
      label: item.label,
      kind: item.kind,
      intensity: item.intensity,
    })),
    // 旧品格结构暂不实施时不把轴值送给判定层，避免误接线
    virtues: virtueEnabled ? { ...account.virtues } : {},
    virtueEnabled,
  }
}
