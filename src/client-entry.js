/**
 * 客户端半入口：注册侧栏入口 + 主区工作台（0.3.0）。
 * 本文件由 build.mjs 打成 client/client.js，并包上 ModuleLoader 握手。
 * ModuleLoader id 必须等于 package.json 的 name；侧栏 PANEL_ID 保持 'dafeiyu-kanban'。
 */
import { mountWorkbench } from './workbench.js'
import { injectStyles } from './styles.js'

export const inject = ['slots']

const PANEL_ID = 'dafeiyu-kanban'
const PACKAGE_NAME = 'dafeiyu-memory'

export function createClient(React) {
  const h = React.createElement

  function Icon(props) {
    const size = props.size || 20
    const active = !!props.active
    return h('svg', {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      'aria-hidden': 'true',
    },
    h('circle', { cx: 9, cy: 12, r: 7, fill: active ? '#f0b445' : '#c9a24a' }),
    h('circle', { cx: 15, cy: 12, r: 7, fill: active ? '#c050d0' : '#8a4aa0' }),
    h('circle', { cx: 12, cy: 12, r: 3.2, fill: '#5ee8ff' }))
  }

  function Page(props) {
    const ref = React.useRef(null)
    React.useEffect(() => {
      const host = ref.current
      if (!host) return undefined
      const api = mountWorkbench(host, { ctx: props && props.ctx })
      return () => { if (api) api.destroy() }
    }, [])
    return h('div', {
      ref,
      className: 'dfyk-page',
      style: { height: '100%', minHeight: 0, width: '100%' },
    })
  }

  function apply(ctx) {
    const slots = ctx.slots
    ctx.effect(() => injectStyles(), PACKAGE_NAME + ':styles')
    slots.inject('sidebar.panellist', () => slots.register({
      name: 'sidebar.panellist',
      id: PANEL_ID,
      order: 2,
      label: () => '记忆全貌',
    }, Icon))
    slots.inject('main', () => slots.register({
      name: 'main',
      key: PANEL_ID,
    }, function KanbanPage(pageProps) {
      return h(Page, Object.assign({ ctx }, pageProps || {}))
    }))
  }

  return { inject, apply }
}
