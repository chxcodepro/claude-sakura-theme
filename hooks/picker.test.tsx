import { expect, test } from 'claude-code/testing'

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
  expect(await desk.findAll({ type: 'Button' })).toHaveLength(7)
  await desk.press({ key: 'ds-deep-cute' })
  expect(scenes.at(-1)).toBe('sakura-ds-deep-cute')
  expect(stored.get('theme')).toBe('ds-deep-cute')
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
