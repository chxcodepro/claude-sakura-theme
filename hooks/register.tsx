import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { sceneLayersOf, sceneOf } from './scenes.js'
import { DEFAULT_THEME, findTheme, THEMES } from './themes.js'
import type { SakuraTheme } from './themes.js'
import { makeThumb, THUMB_HEIGHT, THUMB_WIDTH } from './thumbs.js'

const STORE_KEY = 'theme'
const STORE_HD = 'hd'
const SCENE_PREFIX = 'sakura-'
// 高清背景的场景名多一个后缀，画背景时据此选分层版本
const HD_SUFFIX = '-hd'

// 面板开没开、当前是哪套（会话内的状态，画面板时读）
const isPickerOpen = atom({ plugin: 'sakura-theme', key: 'isPickerOpen' } as const, false)
const current = atom({ plugin: 'sakura-theme', key: 'current' } as const, DEFAULT_THEME)
// 角色和整幅画主题用高清分层背景（静止，默认）还是普通背景（会动）
const isHd = atom({ plugin: 'sakura-theme', key: 'isHd' } as const, true)

// 预览卡片要用的颜色：这套主题的底色、文字色和强调色
const thumbOf = (t: SakuraTheme) => {
  const mode = t.colors.light ?? t.colors.dark
  const accent = t.colors.roles?.accent
  return makeThumb({
    scene: t.scene,
    thumbArt: t.thumbArt,
    anchors: { ...mode?.gray?.anchors },
    accent: typeof accent === 'string' ? accent : '#bd106b',
    glass: t.glass,
    style: t.style,
  })
}

// 一套主题的配色、背景和预览卡片，算好放着，换主题和画背景时直接用
const build = (t: SakuraTheme) => {
  const { theme, problems } = makeColors(t.colors)
  return { t, colors: theme, problems, scene: sceneOf(t.scene), layers: sceneLayersOf(t.scene), thumb: thumbOf(t) }
}

// 加载时把每套主题都算好
const BUILT = new Map(THEMES.map(t => [t.id, build(t)] as const))

const builtOf = (id: string) => BUILT.get(id) ?? BUILT.get(DEFAULT_THEME)!

// 上次选的主题，跨会话保存
const savedId = async ($: EngineInterface) => {
  const saved = await $.store.get(STORE_KEY)
  return typeof saved === 'string' && BUILT.has(saved) ? saved : DEFAULT_THEME
}

const apply = async ($: EngineInterface, id: string) => {
  const b = builtOf(id)
  const hd = b.layers !== undefined && (await read($, isHd))
  // 会让 Desktop 整个不上色的配色问题，弹出来提醒
  const unpainted = b.problems.find(line => line.startsWith("Desktop won't paint"))
  if (unpainted !== undefined) $.ui.toast(unpainted)

  const base: ThemeSetArgs = {
    colors: b.colors,
    backdrop: { scene: SCENE_PREFIX + b.t.id + (hd ? HD_SUFFIX : ''), glass: b.t.glass },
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

// 选定一套：记住、更新面板高亮、换上主题
const choose = async ($: EngineInterface, id: string) => {
  await $.store.set(STORE_KEY, id)
  await update($, current, () => id)
  return apply($, id)
}

// 切换高清背景：记住，再把当前主题重新换上一次
const setHd = async ($: EngineInterface, wanted: boolean) => {
  await $.store.set(STORE_HD, wanted)
  await update($, isHd, () => wanted)
  return apply($, await read($, current))
}

const HD_WORDS = ['高清', 'hd']
const MOTION_WORDS = ['动态', '会动', 'motion']

const usage = () =>
  `可选主题：${THEMES.map(t => `${t.name}（/sakura ${t.aliases[1] ?? t.id}）`).join('、')}；只输入 /sakura 会打开选择面板。`
  + '角色主题可以换高清背景：/sakura 高清（画面静止），/sakura 动态（换回会动的普通背景）。'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'sakura',
      description: '打开樱花主题面板，或直接写主题名切换',
      argumentHint: '[主题名]',
      immediate: true,
    })
    const id = await savedId($)
    await update($, current, () => id)
    // 没选过就用高清；明确关掉过（false）才用会动的普通版
    const hd = await $.store.get(STORE_HD)
    await update($, isHd, () => hd !== false)
    await apply($, id)
    return next(e)
  })

  on('command.run', { command: 'sakura' }, async ($, e) => {
    const word = e.args.trim()
    if (!word) {
      // 只输入 /sakura：在输入框上方打开面板，不进对话
      await update($, isPickerOpen, () => true)
      return { isTextDisplayOnly: true }
    }
    if (HD_WORDS.includes(word.toLowerCase()) || MOTION_WORDS.includes(word.toLowerCase())) {
      const wanted = HD_WORDS.includes(word.toLowerCase())
      const t = await setHd($, wanted)
      const note = builtOf(t.id).layers === undefined ? '，当前这套没有高清背景，换到角色主题时生效' : ''
      return { text: wanted ? `角色背景：高清（静止）${note}` : `角色背景：会动的普通版${note}`, isTextDisplayOnly: true }
    }
    const found = findTheme(word)
    if (!found) return { text: `没有叫「${word}」的主题。${usage()}`, isTextDisplayOnly: true }
    const t = await choose($, found.id)
    return { text: `樱花主题：${t.name}`, isTextDisplayOnly: true }
  })

  // 发消息时收起面板：放到后台做，出错也不挡住消息
  on('prompt.submit', ($, e, next) => {
    void (async () => {
      if (await read($, isPickerOpen)) await update($, isPickerOpen, () => false)
    })().catch(() => {})
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || !(await read($, isPickerOpen))) return next(e)

    const id = await read($, current)
    const hd = await read($, isHd)
    const { Box, Button, Text } = $.ui.resolve(e)
    const close = () => update($, isPickerOpen, () => false)
    const pick = (t: SakuraTheme, i: number) => (
      <Button
        key={t.id}
        label={t.name}
        hotkey={i < 9 ? String(i + 1) : undefined}
        variant={t.id === id ? 'primary' : 'secondary'}
        onPress={() => choose($, t.id)}
      />
    )

    // 终端画不了图：只有一排按钮
    if (e.surface === 'terminal') {
      return (
        <Box flexDirection="row" flexWrap="wrap" alignItems="center" gap={1}>
          <Text dimColor>樱花主题</Text>
          {THEMES.map(pick)}
          <Button key="close" label="关闭" dimColor onPress={close} />
        </Box>
      )
    }

    // 桌面、编辑器、手机：每套一张预览卡片，上面是缩略图，下面是按钮；当前这套用它的强调色描边。
    // 卡片排成一行，面板只有一张卡片高：引擎按文字估面板高度，不算图片的像素高度，
    // 面板一高到要上下滚，往下拉就会被它弹回去。一行放不下时左右滑（桌面和手机自己处理横向滚动）；
    // VS Code 不能横着滚，那里换行排。
    const { Svg } = $.ui.resolve(e)
    const sideways = e.surface !== 'vscode'
    const keys = `数字键 1–${Math.min(THEMES.length, 9)} 也行`
    return (
      <Box flexDirection="column" gap={0}>
        <Box flexDirection="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Text dimColor>{sideways ? `樱花主题：点名字换上，${keys}；放不下时左右滑` : `樱花主题：点名字换上，${keys}`}</Text>
          <Box flexDirection="row" alignItems="center" gap={1}>
            <Button
              key="hd"
              label={hd ? '角色背景：高清·静止' : '角色背景：会动'}
              variant="secondary"
              onPress={() => setHd($, !hd)}
            />
            <Button key="close" label="关闭" dimColor onPress={close} />
          </Box>
        </Box>
        <Box flexDirection="row" flexWrap={sideways ? 'nowrap' : 'wrap'} overflowX={sideways ? 'scroll' : undefined} gap={1}>
          {THEMES.map((t, i) => {
            const b = builtOf(t.id)
            const accent = t.colors.roles?.accent
            return (
              <Box
                key={`card-${t.id}`}
                flexDirection="column"
                alignItems="center"
                flexShrink={0}
                gap={0}
                padding={0}
                borderStyle="round"
                borderColor={t.id === id && typeof accent === 'string' ? accent : 'transparent'}
              >
                <Svg source={b.thumb} alt={`${t.name}预览：${t.alt}`} width={THUMB_WIDTH} height={THUMB_HEIGHT} />
                {pick(t, i)}
              </Box>
            )
          })}
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const scene = e.props.scene
    if (!scene.startsWith(SCENE_PREFIX)) return next(e)

    const name = scene.slice(SCENE_PREFIX.length)
    const hd = name.endsWith(HD_SUFFIX)
    const b = builtOf(hd ? name.slice(0, -HD_SUFFIX.length) : name)
    const { Box, Svg } = $.ui.resolve(e)
    if (!hd || b.layers === undefined) return <Svg source={b.scene} alt={b.t.alt} />
    // 高清：几层 Svg 叠在一起（桌面版把每个都铺满窗口），只有第一层带描述
    return (
      <Box>
        {b.layers.map((source, i) => <Svg source={source} alt={i === 0 ? b.t.alt : ''} />)}
      </Box>
    )
  })
}
