export function startForgettingScheduler(ctx, memory, config) {
  if (config.forgettingEnabled === false) return
  const hour = config.decayHour ?? 0
  const minute = config.decayMinute ?? 5
  const timer = setInterval(() => {
    const now = new Date()
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now)
    const get = (type) => Number(parts.find((part) => part.type === type)?.value)
    if (get('hour') === hour && get('minute') === minute) {
      const last = memory.store.getMeta().lastDecayAt
      const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(now)
      if (last && last.slice(0, 10) === today) return
      memory.applyDailyDecay()
    }
  }, 60 * 1000)

  ctx.effect(() => () => clearInterval(timer))
}
