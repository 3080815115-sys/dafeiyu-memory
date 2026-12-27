/**
 * 后台整理（代码行名 dream）作为组合包里单独一行插件，默认在 cordis.patch.yml 里 disabled: true。
 * 启用本行只表示打开可选项入口，不自动等于已经做夜间整合。
 * 真正的整合改写还须主插件 config.dreamEnabled，并且须知悉风险：
 * 可能误合并不同事件，也可能误判情绪状态。
 */
export const name = 'dafeiyu-memory-dream'

export function apply(_ctx) {
  console.info('[dafeiyu-memory] 后台整理插件行已加载；整合改写默认仍不执行。风险：可能误合并不同事件，也可能误判情绪状态。')
}
