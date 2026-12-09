import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { makeScene } from './scene.js'
import { DEFAULT_THEME, findTheme, THEMES } from './themes.js'

const STORE_KEY = 'theme'
const SCENE_PREFIX = 'sakura-'

// 加载时把每套主题的配色和背景都算好
const BUILT = new Map(
  THEMES.map(t => {
    const { theme, problems } = makeColors(t.colors)
    return [t.id, { t, colors: theme, problems, scene: makeScene(t.scene) }] as const
  }),
)

const builtOf = (id: string) => BUILT.get(id) ?? BUILT.get(DEFAULT_THEME)!

// 上次选的主题，跨会话保存
const savedId = async ($: EngineInterface) => {
  const saved = await $.store.get(STORE_KEY)
  return typeof saved === 'string' && BUILT.has(saved) ? saved : DEFAULT_THEME
}

const apply = async ($: EngineInterface, id: string) => {
  const b = builtOf(id)
  // 会让 Desktop 整个不上色的配色问题，弹出来提醒
  const unpainted = b.problems.find(line => line.startsWith("Desktop won't paint"))
  if (unpainted !== undefined) $.ui.toast(unpainted)

  const base: ThemeSetArgs = {
    colors: b.colors,
    backdrop: { scene: SCENE_PREFIX + b.t.id, glass: b.t.glass },
  }
  let set
  try {
    set = await $.theme.set({ ...base, style: b.t.style })
  } catch (error) {
    // 样式被拒（比如旧版本不支持）时退回只设配色和背景
    $.ui.log(`sakura-theme: style refused: ${String(error)}`)
    set = await $.theme.set(base)
  }
  if (!set.isDrawn) $.ui.status(set.reason)
  return b.t
}

const usage = () =>
  `可选主题：${THEMES.map(t => `${t.name}（/sakura ${t.aliases[1] ?? t.id}）`).join('、')}；不带参数就轮换到下一套。`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'sakura',
      description: '切换樱花主题：桃红 / 珊瑚 / 暮樱橘',
      argumentHint: '[桃红|珊瑚|橘]',
      immediate: true,
    })
    await apply($, await savedId($))
    return next(e)
  })

  on('command.run', { command: 'sakura' }, async ($, e) => {
    const word = e.args.trim()
    let id: string
    if (word) {
      const found = findTheme(word)
      if (!found) return { text: `没有叫「${word}」的主题。${usage()}`, isTextDisplayOnly: true }
      id = found.id
    } else {
      // 不带参数：轮换到下一套
      const current = await savedId($)
      const i = THEMES.findIndex(t => t.id === current)
      id = THEMES[(i + 1) % THEMES.length]!.id
    }
    await $.store.set(STORE_KEY, id)
    const t = await apply($, id)
    return { text: `樱花主题：${t.name}`, isTextDisplayOnly: true }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const scene = e.props.scene
    if (!scene.startsWith(SCENE_PREFIX)) return next(e)

    const { Svg } = $.ui.resolve(e)
    return <Svg source={builtOf(scene.slice(SCENE_PREFIX.length)).scene} alt="樱花枝下，花瓣慢慢飘落" />
  })
}
