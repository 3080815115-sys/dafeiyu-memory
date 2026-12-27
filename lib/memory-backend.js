import Schema from '@deepseek-ai/schemastery'
import { createStore } from './store.js'
import { createMemorySystem } from './memory.js'
import { createEmotionSystem } from './emotion.js'
import { createDream } from './dream.js'
import { registerHooks, scopeFromAgent } from './hooks.js'
import { registerTools } from './tools.js'
import { createRecallState } from './prompt.js'
import { startForgettingScheduler } from './scheduler.js'
import { registerKanbanRoute, refreshAndPersist } from './kanban-route.js'

export const name = 'dafeiyu-memory'
export const inject = ['agents', 'tools', 'systemPrompt', 'webServer']

export const Config = Schema.object({
  dataDir: Schema.string().description('记忆数据目录。留空则使用 $DSH_HOME/data/dafeiyu-memory 或 ~/.dsh/data/dafeiyu-memory。同一条大肥鱼的桌宠与 QQ 应指向同一目录，共用一份记忆与同一本多巴胺账本。'),
  topK: Schema.number().default(5).description('每轮自动召回的条数上限。规划锁定最多五条。'),
  similarityThreshold: Schema.number().default(0.15).description('关键词重叠门槛。规划锁定零点一五。这不是向量相似度，不要和旧 LivingMemory 的 0.45 混用。'),
  recentMemoryCount: Schema.number().default(0).description('近处留位槽数。规划锁定默认 0，不改成 1 或 2。'),
  skipChattyRecall: Schema.boolean().default(true).description('闲聊不检索。默认开启：判定为日常闲聊时不每轮自动检索；只有明显在问以前的事或提到相关话题（含关系锁 / 约定 / 爸爸）时才召回。'),
  isolateSessions: Schema.boolean().default(false).description('按会话隔成互不相通的库。默认 false：同一条大肥鱼的桌宠与 QQ 共用一份记忆。群聊仍不召回大号私聊记忆。'),
  sharedMemoryAcrossBodies: Schema.boolean().default(true).description('捉虫（桌宠）与 QQ 两处身体共用一份记忆、同一本多巴胺账本。默认开启。不要按会话写成三份库。'),
  allowGroupRecallPrivate: Schema.boolean().default(false).description('必须保持 false，才符合「群聊不召回大号私聊记忆」的设计口径。'),
  dadPeerIds: Schema.array(Schema.string()).default([]).description('大号在 QQ 通道中的 peer / openid。用于关系锁和可见性；空数组时仅按 c2c/group 粗分。'),
  autoCaptureEnabled: Schema.boolean().default(true).description('摘要层自动收纳。只写摘要层，不把整段原文自动塞进长期记忆。'),
  autoCaptureTurns: Schema.number().default(10).description('大约每多少轮收一次摘要。规划锁定约每十轮。'),
  contextWindowSoftLimit: Schema.number().default(24).description('上下文窗口软上限（条数）。窗口还没塞满时须按此区间提前收摘要，不能只靠每十轮。'),
  earlyCaptureMessageCount: Schema.number().default(16).description('未满前提前收摘要的条数门槛。到达此条数或到达 autoCaptureTurns 时收一次。'),
  enableMemorizeTool: Schema.boolean().default(true).description('主动写入工具默认打开。只允许白名单四条写入长期记忆；禁止把玩笑写成事实。'),
  forgettingEnabled: Schema.boolean().default(true).description('遗忘曲线日常维护（衰减、归档）。不是 Dream。'),
  decayRate: Schema.number().default(0.005),
  archiveAfterDays: Schema.number().default(120),
  archiveBelow: Schema.number().default(0.25),
  decayHour: Schema.number().default(0),
  decayMinute: Schema.number().default(5),
  protectByModelImportance: Schema.boolean().default(false).description('不要用模型随手给的重要性数字自动进保护名单。保护只由规则授予。'),
  virtueEnabled: Schema.boolean().default(false).description('旧结构旧结构：已停用。必须保持 false，不要打开，不要接到多巴胺或杏仁核。'),
  dreamEnabled: Schema.boolean().default(false).description('后台整理（代码开关名 dreamEnabled），默认关闭。开启有误合并、误判情绪的风险。对外不叫 Dream。'),
})

export function apply(ctx, config) {
  const store = createStore(config)
  const memory = createMemorySystem(store, config)
  memory.config = config
  // 用户安装套件：首次启动不自动写入关系锁。
  const emotion = createEmotionSystem(store, memory, config)
  const dream = createDream(memory, config)
  const recall = createRecallState()
  const runtime = {
    config,
    memory,
    emotion,
    dream,
    current: { agent: null, scope: null },
    currentAgent() {
      return this.current.agent
    },
    currentScope(agent) {
      if (agent) return scopeFromAgent(agent, {})
      return this.current.scope
    },
    attachAgent(agent, scope) {
      this.current.agent = agent
      this.current.scope = scope
      recall.bind(agent, memory, config)
    },
    updateRecall(agent, scope, query) {
      this.current.agent = agent
      this.current.scope = scope
      return recall.update(agent, memory, scope, query, config)
    },
    updatePresence(agent, text) {
      recall.updatePresence(agent, text, memory, config)
    },
    defineTool: undefined,
  }

  registerTools(ctx, memory, config, runtime)
  registerHooks(ctx, memory, config, runtime)
  startForgettingScheduler(ctx, memory, config)
  const affectTimer = setInterval(() => emotion.tickAll(), 60 * 1000)
  ctx.effect(() => () => clearInterval(affectTimer))

  if (dream.enabled) {
    console.info('[dafeiyu-memory] 后台整理（dreamEnabled）已打开，但仍须知悉风险：可能误合并不同事件，也可能误判情绪状态。整合改写算法尚未在获准后实现。')
  }
  if (config.virtueEnabled === true) {
    console.warn('[dafeiyu-memory] virtueEnabled=true，但规划要求旧品格结构先写入、暂不实施。请改回 false，除非煜另行点头。')
  }

  const getSnapshot = () => refreshAndPersist(memory, emotion, config)
  try { getSnapshot() } catch (err) {
    console.warn('[dafeiyu-memory] 看板快照初始化失败：', err && err.message ? err.message : err)
  }
  const rawUpsert = memory.store.upsertMemory.bind(memory.store)
  memory.store.upsertMemory = (item) => {
    const saved = rawUpsert(item)
    try { getSnapshot() } catch {}
    return saved
  }
  const rawLedger = memory.store.upsertLedger.bind(memory.store)
  memory.store.upsertLedger = (entry) => {
    const saved = rawLedger(entry)
    try { getSnapshot() } catch {}
    return saved
  }
  const rawAffect = memory.store.upsertAffect.bind(memory.store)
  memory.store.upsertAffect = (account) => {
    const saved = rawAffect(account)
    try { getSnapshot() } catch {}
    return saved
  }
  registerKanbanRoute(ctx, { memory, emotion, config, getSnapshot })
  const snapTimer = setInterval(() => {
    try { getSnapshot() } catch {}
  }, 60 * 1000)
  ctx.effect(() => () => clearInterval(snapTimer))

  return { memory, emotion, dream, getKanbanSnapshot: getSnapshot }
}
