import { expect, test } from 'claude-code/testing'

import { sceneLayersOf, sceneOf } from './scenes.js'
import { THEMES } from './themes.js'

const BAND = {
  plugin: 'sakura-theme',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 40,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 39 },
    view: {},
  },
} as const

test('/sakura 打开面板：桌面每套一张预览卡片，终端只有按钮；点一下就换主题', async ($, on) => {
  // 这些钩子代替引擎
  const stored = new Map<string, unknown>()
  const scenes: string[] = []
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sakura' } }))
  on('store.get', (_, e) => ({ value: stored.get(e.key) }))
  on('store.set', (_, e) => {
    stored.set(e.key, e.value)
    return { value: undefined }
  })
  on('theme.set', (_, e) => {
    scenes.push(e.backdrop?.scene ?? '')
    return { value: { isDrawn: true, requestId: 'theme' } }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(scenes).toEqual(['sakura-peach'])
  await $.command.run({
    command: 'sakura',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 100 },
  })

  const desk = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(await desk.findAll({ type: 'Svg' })).toHaveLength(6)
  // 六套主题 + 高清开关 + 关闭
  expect(await desk.findAll({ type: 'Button' })).toHaveLength(8)
  // 角色主题默认用高清分层背景，场景名带 -hd
  await desk.press({ key: 'ds-deep-cute' })
  expect(scenes.at(-1)).toBe('sakura-ds-deep-cute-hd')
  expect(stored.get('theme')).toBe('ds-deep-cute')

  // 关掉高清：换回会动的普通背景，并记住这个选择
  await desk.press({ key: 'hd' })
  expect(scenes.at(-1)).toBe('sakura-ds-deep-cute')
  expect(stored.get('hd')).toBe(false)
  await desk.unmount()

  for (const surface of ['vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.findAll({ type: 'Svg' })).toHaveLength(6)
    await ui.unmount()
  }

  const term = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await term.findAll({ type: 'Svg' })).toHaveLength(0)
  expect(await term.findAll({ type: 'Button' })).toHaveLength(7)
  await term.press({ key: 'close' })
  expect(await term.find({ type: 'Button' })).toBeUndefined()
  await term.unmount()
})

const BACKDROP = (scene: string) => ({
  plugin: 'sakura-theme',
  component: 'Backdrop',
  surface: 'desktop',
  props: { scene, plugin: 'sakura-theme', glass: { blur: 16, opacity: 0.6 } },
}) as const

test('背景：普通版是一个会动的 Svg，高清版是几层 Svg 叠在一起；樱花主题没有高清版', async ($) => {
  const plain = await $.ui.mount(BACKDROP('sakura-girl-cute'))
  expect(await plain.findAll({ type: 'Svg' })).toHaveLength(1)
  await plain.unmount()

  // 层数跟着立绘数据走：背景一层 + 立绘切成的几层
  const layersOf = (id: string) => sceneLayersOf(THEMES.find(t => t.id === id)!.scene)!.length
  for (const [scene, layers] of [['sakura-girl-cute-hd', layersOf('girl-cute')], ['sakura-ds-sunny-cute-hd', layersOf('ds-sunny-cute')]] as const) {
    const hd = await $.ui.mount(BACKDROP(scene))
    const svgs = await hd.findAll({ type: 'Svg' })
    expect(svgs).toHaveLength(layers)
    await hd.unmount()
  }

  const sakura = await $.ui.mount(BACKDROP('sakura-peach-hd'))
  expect(await sakura.findAll({ type: 'Svg' })).toHaveLength(1)
  await sakura.unmount()
})

// 桌面版清洗 Svg 时把 <tag .../> 写成 <tag ...></tag>，改写后超过 131072 字符的 Svg 会被整个丢掉（高清立绘曾因此丢层）
const rewritten = (svg: string) =>
  svg.length + [...svg.matchAll(/<([a-zA-Z]+)[^<>]*\/>/g)].reduce((n, m) => n + m[1]!.length + 2, 0)

test('每张背景 Svg 按桌面版改写后的长度都在 131072 字符以内', () => {
  for (const t of THEMES) {
    for (const svg of [sceneOf(t.scene), ...(sceneLayersOf(t.scene) ?? [])]) {
      expect(rewritten(svg)).toBeLessThanOrEqual(131072)
    }
  }
})
