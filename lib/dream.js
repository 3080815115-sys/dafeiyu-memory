/**
 * 后台整理（代码模块名仍叫 dream，产品对外不叫 Dream）。
 * 指留痕迹的整合改写 / 夜间自动整理；独立开关，默认关闭。
 * 不要把日常维护（去重、衰减、归档）绑进本模块。
 * 开启后的目标：把同一段经历的碎片收成更清楚的一条，并在事情状态变化后更新旧理解。
 * 风险（必须保留）：可能误合并不同事件，也可能误判情绪状态。
 * 当前算法尚未实现；dreamEnabled 必须保持 false，除非项目所有者另行决定。
 */

export function createDream(memory, config) {
  return {
    enabled: config.dreamEnabled === true,
    risks: ['可能误合并不同事件', '可能误判情绪状态'],
    async run() {
      if (config.dreamEnabled !== true) {
        return { ran: false, reason: '后台整理默认关闭，未执行整合改写。' }
      }
      return {
        ran: false,
        reason: '后台整理已作为可选项留下开关，整合改写算法尚未在获准施工后实现。开启前须知悉误合并与误判情绪的风险。',
        risks: ['可能误合并不同事件', '可能误判情绪状态'],
      }
    },
  }
}
