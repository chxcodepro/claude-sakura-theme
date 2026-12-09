// 全部主题：三套樱花（数值来自樱花粉选择器，背景染粉 40%，强调色和气泡跟随花色）、
// 一套 Claude 娘（书房午后配色 + 萌系立绘，见 girl-art.ts）、
// 两套 DeepSeek 娘（深海·晴 / 深海·夜 两种配色 + 萌系立绘，见 deepseek-art.ts，那个文件按 CC BY-NC-SA 4.0 发布）
import type { ThemeBackdropGlass, ThemeStyle } from 'claude-code'

import { DEEPSEEK_CUTE } from './deepseek-art.js'
import { DEEPSEEK_CUTE_HD } from './deepseek-art-hd.js'
import { DEEPSEEK_CUTE_THUMB } from './deepseek-thumbs.js'
import { GIRL_CUTE } from './girl-art.js'
import type { GirlArt } from './girl-art.js'
import { GIRL_CUTE_HD } from './girl-art-hd.js'
import { GIRL_CUTE_THUMB } from './girl-thumbs.js'
import type { makeColors } from './make-colors.js'
import type { GirlArtLayers } from './scene-girl.js'
import type { AnyScenePalette } from './scenes.js'

export type SakuraTheme = {
  id: string
  name: string
  // /sakura 后面能用的叫法
  aliases: readonly string[]
  colors: Parameters<typeof makeColors>[0]
  glass: ThemeBackdropGlass
  style: ThemeStyle
  scene: AnyScenePalette
  // 面板预览卡片用的小图：角色主题的低分辨率立绘；樱花主题不用
  thumbArt?: GirlArt
  // 背景的无障碍描述
  alt: string
}

const ROLES = { danger: '#c23b4b', success: '#3f8a5c', warning: '#a8701c', pro: '#8a5cb8' } as const
const TEXT = { 'text-primary': '#2e2226', 'text-secondary': '#5a474d', 'text-muted': '#6e5a60' } as const

// DeepSeek 娘的两套配色：深海·晴（浅色）、深海·夜（深色），背景是往上冒的气泡，人物几乎不出画
const WHALE = {
  sunny: {
    colors: {
      label: 'DeepSeek Girl Sunny',
      only: 'light',
      roles: { accent: '#1f5fae', danger: '#b83a4a', success: '#2f7d5a', warning: '#946a10', pro: '#6a55b0' },
      light: {
        gray: {
          anchors: {
            'surface-0': '#eaf1f7', 'surface-1': '#f2f7fb', 'surface-2': '#f9fcfe', 'surface-3': '#f9fcfe',
            'text-primary': '#16263a', 'text-secondary': '#3d5068', 'text-muted': '#53647a',
          },
        },
      },
    },
    glass: { blur: 16, tint: '#f2f7fb', opacity: 0.62 },
    style: {
      Heading: { color: '#18508f' },
      UserMessage: {
        color: '#16263a', backgroundColor: '#d6e6f7', radius: 18, paddingX: 16, paddingY: 10,
        borderColor: '#1f5fae44', borderWidth: 1, shadow: { y: 4, blur: 14, color: '#1f5fae22' },
      },
      AssistantMessage: {
        backgroundColor: '#f9fcfef0', radius: 18, paddingX: 18, paddingY: 12,
        borderColor: '#1f5fae33', borderWidth: 1, shadow: { y: 6, blur: 20, color: '#16263a14' },
      },
      ToolUse: { color: '#3d5068', backgroundColor: '#f2f7fbf0', radius: 12, paddingX: 10, borderColor: '#1f5fae33' },
    },
    scene: {
      sky: ['#dcebf7', '#eaf2f9', '#f3f8fc'],
      glow: { color: '#9fd0ff', opacity: 0.35 },
      mist: { color: '#7fb8e8', opacity: 0.25 },
      floaters: ['#5fa0e0', '#8cc4f0', '#3f7fc8'],
      floaterCount: 18,
    },
  },
  deep: {
    colors: {
      label: 'DeepSeek Girl Deep',
      only: 'dark',
      roles: { accent: '#6cb2ff', danger: '#f0707f', success: '#6fd0a0', warning: '#e8c070', pro: '#b8a6f0' },
      dark: {
        gray: {
          anchors: {
            'surface-0': '#0f1a2a', 'surface-1': '#142236', 'surface-2': '#1a2a40', 'surface-3': '#203149',
            'text-primary': '#e8f0fa', 'text-secondary': '#b9c8da', 'text-muted': '#93a4b9',
          },
        },
      },
    },
    glass: { blur: 18, tint: '#0f1a2a', opacity: 0.6 },
    style: {
      Heading: { color: '#8cc4ff' },
      UserMessage: {
        color: '#eef5ff', backgroundColor: '#1f3a5c', radius: 18, paddingX: 16, paddingY: 10,
        borderColor: '#6cb2ff40', borderWidth: 1, shadow: { y: 4, blur: 14, color: '#00000059' },
      },
      AssistantMessage: {
        backgroundColor: '#142236eb', radius: 18, paddingX: 18, paddingY: 12,
        borderColor: '#6cb2ff24', borderWidth: 1, shadow: { y: 6, blur: 20, color: '#00000066' },
      },
      ToolUse: { color: '#b9c8da', backgroundColor: '#1a2a40e6', radius: 12, paddingX: 10, borderColor: '#6cb2ff1f' },
    },
    scene: {
      sky: ['#13243a', '#0f1a2a', '#0a121e'],
      glow: { color: '#3f8fe0', opacity: 0.3 },
      mist: { color: '#1f5fae', opacity: 0.3 },
      stars: { color: '#dceaff', count: 16 },
      floaters: ['#6cb2ff', '#9fd0ff', '#3f7fc8'],
      floaterCount: 16,
    },
  },
} as const

const BASE: readonly SakuraTheme[] = [
  {
    id: 'peach',
    name: '春樱·桃红',
    aliases: ['peach', '桃红', '粉', '1'],
    alt: '樱花枝下，桃红花瓣慢慢飘落',
    colors: {
      label: 'Sakura Peach',
      only: 'light',
      roles: { accent: '#bd106b', ...ROLES },
      light: {
        gray: {
          anchors: { 'surface-0': '#f8bedd', 'surface-1': '#fbc3e1', 'surface-2': '#ffc8e6', 'surface-3': '#ffc8e6', ...TEXT },
        },
      },
    },
    glass: { blur: 18, tint: '#f8bedd', opacity: 0.6 },
    style: {
      Heading: { color: '#a10e5b' },
      UserMessage: {
        color: '#2e2226', backgroundColor: '#ffaddb', radius: 18, paddingX: 16, paddingY: 10,
        borderColor: '#bd106b55', borderWidth: 1, shadow: { y: 4, blur: 14, color: '#bd106b22' },
      },
      AssistantMessage: {
        backgroundColor: '#fbc3e1f2', radius: 18, paddingX: 18, paddingY: 12,
        borderColor: '#bd106b44', borderWidth: 1, shadow: { y: 6, blur: 20, color: '#5a2a3a14' },
      },
      ToolUse: { color: '#5a474d', backgroundColor: '#ffc8e6f0', radius: 12, paddingX: 10, borderColor: '#bd106b44' },
    },
    scene: {
      sky: ['#f9b9da', '#fdc2e1', '#f8bedd'],
      glow: { color: '#ffffff', opacity: 0.7 },
      mist: { color: '#f776b6', opacity: 0.4 },
      branch: '#5e4448',
      blossoms: ['#ffd9ee', '#ffb3de', '#ff66bc', '#ff26a1', '#ff0090'],
      center: '#d81c75',
      petals: ['#ffb3de', '#ff66bc', '#ff26a1', '#ff0090'],
      petalCount: 36,
    },
  },
  {
    id: 'coral',
    name: '春樱·珊瑚',
    aliases: ['coral', '珊瑚', '橙', '2'],
    alt: '樱花枝下，珊瑚色花瓣慢慢飘落',
    colors: {
      label: 'Sakura Coral',
      only: 'light',
      roles: { accent: '#bd4a3a', ...ROLES },
      light: {
        gray: {
          anchors: { 'surface-0': '#f8d6c9', 'surface-1': '#fbdacd', 'surface-2': '#ffdfd2', 'surface-3': '#ffdfd2', ...TEXT },
        },
      },
    },
    glass: { blur: 18, tint: '#f8d6c9', opacity: 0.6 },
    style: {
      Heading: { color: '#a13f31' },
      UserMessage: {
        color: '#2e2226', backgroundColor: '#ffd3bc', radius: 18, paddingX: 16, paddingY: 10,
        borderColor: '#bd4a3a55', borderWidth: 1, shadow: { y: 4, blur: 14, color: '#bd4a3a22' },
      },
      AssistantMessage: {
        backgroundColor: '#fbdacdf2', radius: 18, paddingX: 18, paddingY: 12,
        borderColor: '#bd4a3a44', borderWidth: 1, shadow: { y: 6, blur: 20, color: '#5a2a3a14' },
      },
      ToolUse: { color: '#5a474d', backgroundColor: '#ffdfd2f0', radius: 12, paddingX: 10, borderColor: '#bd4a3a44' },
    },
    scene: {
      sky: ['#f9d0c6', '#fddacd', '#f8d6c9'],
      glow: { color: '#ffffff', opacity: 0.7 },
      mist: { color: '#f7a48f', opacity: 0.4 },
      branch: '#5e4448',
      blossoms: ['#ffeae0', '#ffd5c0', '#ffac82', '#ff894d', '#ff742e'],
      center: '#d85048',
      petals: ['#ffd5c0', '#ffac82', '#ff894d', '#ff742e'],
      petalCount: 36,
    },
  },
  {
    // 深色：暮樱底色，橘色樱花，背景染粉 40%
    id: 'dusk',
    name: '暮樱·橘',
    aliases: ['dusk', '橘', '暮樱', '3'],
    alt: '暮色里的樱花枝，橘色花瓣飘落，天上有弯月和星星',
    colors: {
      label: 'Sakura Dusk',
      only: 'dark',
      roles: { accent: '#ff7733', danger: '#e0606e', success: '#8fc4a0', warning: '#e3b176', pro: '#c0a0d8' },
      dark: {
        gray: {
          anchors: {
            'surface-0': '#3f271f', 'surface-1': '#452c24', 'surface-2': '#4a302a', 'surface-3': '#50352e',
            'text-primary': '#f4e9e8', 'text-secondary': '#d6c3c3', 'text-muted': '#b09c9d',
          },
        },
      },
    },
    glass: { blur: 18, tint: '#3f271f', opacity: 0.6 },
    style: {
      Heading: { color: '#ff925c' },
      UserMessage: {
        color: '#fff5f8', backgroundColor: '#693923', radius: 18, paddingX: 16, paddingY: 10,
        borderColor: '#ff773340', borderWidth: 1, shadow: { y: 4, blur: 14, color: '#00000059' },
      },
      AssistantMessage: {
        backgroundColor: '#452c24eb', radius: 18, paddingX: 18, paddingY: 12,
        borderColor: '#ff773324', borderWidth: 1, shadow: { y: 6, blur: 20, color: '#00000066' },
      },
      ToolUse: { color: '#d6c3c3', backgroundColor: '#4a302ae6', radius: 12, paddingX: 10, borderColor: '#ff77331f' },
    },
    scene: {
      sky: ['#633d3e', '#4b2e2a', '#3c231c'],
      glow: { color: '#ffc9ad', opacity: 0.32 },
      mist: { color: '#b96652', opacity: 0.26 },
      moon: { color: '#fff1ea', opacity: 0.85 },
      stars: { color: '#f6e7e2', count: 14 },
      branch: '#1b1114',
      blossoms: ['#ffebe0', '#ffd6c2', '#ffad85', '#ff8b52', '#ff7733'],
      center: '#d8514b',
      petals: ['#ffd6c2', '#ffad85', '#ff8b52', '#ff7733'],
      petalCount: 36,
    },
  },
  girl('girl-cute', 'Claude娘·可爱', ['cute', '可爱', 'claude娘', '4'], GIRL_CUTE, GIRL_CUTE_HD, GIRL_CUTE_THUMB, '米色书房里，抱着橙色书本、笑得很开心的橙发少女，身边飘着小花'),
  whale('ds-sunny-cute', 'DeepSeek娘·晴·可爱', ['晴可爱', '吃白饭', 'deepseek', '晴', '鲸鱼', '5'], 'sunny', DEEPSEEK_CUTE, DEEPSEEK_CUTE_HD, DEEPSEEK_CUTE_THUMB, '淡蓝的海面，捧着一碗白米饭开心地笑的鲸鱼女仆少女，身边冒着气泡'),
  whale('ds-deep-cute', 'DeepSeek娘·夜·可爱', ['夜可爱', '大肥鱼', '夜', '深海', '6'], 'deep', DEEPSEEK_CUTE, DEEPSEEK_CUTE_HD, DEEPSEEK_CUTE_THUMB, '深夜的海里，捧着一碗白米饭开心地笑的鲸鱼女仆少女，身边冒着气泡'),
]

// 聊天气泡半透明：用户和 Claude 的消息气泡底色统一调到这个不透明度，透出后面的背景。
// 桌面版要求气泡上的字对后面的颜色至少 3:1，不够就整条退回它自己的样式；
// 背景可能是任何颜色，按最坏情况（后面纯黑或纯白）算，60% 时浅色和深色主题都还够
export const BUBBLE_OPACITY = 0.6

type MessageRule = Exclude<NonNullable<ThemeStyle['UserMessage']>, readonly unknown[]>
const seeThroughRule = (r: MessageRule): MessageRule => {
  const m = typeof r.backgroundColor === 'string' ? /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(r.backgroundColor) : null
  if (!m) return r
  const alpha = Math.round(BUBBLE_OPACITY * 255).toString(16).padStart(2, '0')
  return { ...r, backgroundColor: `#${m[1]}${alpha}` }
}
const seeThrough = (r: ThemeStyle['UserMessage']): ThemeStyle['UserMessage'] =>
  r === undefined ? undefined : Array.isArray(r) ? (r as readonly MessageRule[]).map(seeThroughRule) : seeThroughRule(r as MessageRule)

export const THEMES: readonly SakuraTheme[] = BASE.map(t => ({
  ...t,
  style: { ...t.style, UserMessage: seeThrough(t.style.UserMessage), AssistantMessage: seeThrough(t.style.AssistantMessage) },
}))


function whale(id: string, name: string, aliases: readonly string[], mode: keyof typeof WHALE, art: GirlArt, hd: GirlArtLayers, thumbArt: GirlArt, alt: string): SakuraTheme {
  const w = WHALE[mode]
  return {
    id,
    name,
    aliases,
    alt,
    colors: w.colors,
    glass: w.glass,
    style: w.style,
    thumbArt,
    scene: { kind: 'claude-girl', art, hd, floaterShape: 'bubble', bleed: 0.04, ...w.scene },
  }
}

// Claude 娘主题用「书房午后」配色：暖米底、橙色强调（对比度 4.9:1 以上）、桃杏色气泡
function girl(id: string, name: string, aliases: readonly string[], art: GirlArt, hd: GirlArtLayers, thumbArt: GirlArt, alt: string): SakuraTheme {
  return {
    id,
    name,
    aliases,
    alt,
    thumbArt,
    colors: {
      label: 'Claude Girl',
      only: 'light',
      roles: { accent: '#ab4722', danger: '#b83a3a', success: '#4d7c45', warning: '#9a6a0c', pro: '#7a5aa6' },
      light: {
        gray: {
          anchors: {
            'surface-0': '#f3ece0', 'surface-1': '#f8f3ea', 'surface-2': '#fdfaf4', 'surface-3': '#fdfaf4',
            'text-primary': '#2b2420', 'text-secondary': '#574b42', 'text-muted': '#6e6157',
          },
        },
      },
    },
    glass: { blur: 16, tint: '#f8f3ea', opacity: 0.62 },
    style: {
      Heading: { color: '#943b19' },
      UserMessage: {
        color: '#2b2420', backgroundColor: '#f6d9c4', radius: 18, paddingX: 16, paddingY: 10,
        borderColor: '#ab472244', borderWidth: 1, shadow: { y: 4, blur: 14, color: '#ab472222' },
      },
      AssistantMessage: {
        backgroundColor: '#fdfaf4f0', radius: 18, paddingX: 18, paddingY: 12,
        borderColor: '#ab472233', borderWidth: 1, shadow: { y: 6, blur: 20, color: '#5a3a2a14' },
      },
      ToolUse: { color: '#574b42', backgroundColor: '#f8f3eaf0', radius: 12, paddingX: 10, borderColor: '#ab472233' },
    },
    scene: {
      kind: 'claude-girl',
      art,
      hd,
      sky: ['#f7efe2', '#f3eadb', '#eee2cf'],
      glow: { color: '#f0a46b', opacity: 0.3 },
      mist: { color: '#e8b48c', opacity: 0.3 },
      floaters: ['#e07a3f', '#f0a46b', '#f3e6cf', '#d9703a'],
      floaterCount: 16,
    },
  }
}

export const DEFAULT_THEME = 'peach'

// 按 id、名字或别名找主题，找不到返回 undefined
export const findTheme = (word: string): SakuraTheme | undefined => {
  const w = word.trim().toLowerCase()
  if (!w) return undefined
  return THEMES.find(t => t.id === w || t.name.includes(w) || t.aliases.includes(w))
}
