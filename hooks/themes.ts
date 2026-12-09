// 三套樱花主题：配色、毛玻璃、消息样式、背景场景
// 数值来自樱花粉选择器（背景染粉 40%，强调色和气泡跟随花色）
import type { ThemeBackdropGlass, ThemeStyle } from 'claude-code'

import type { makeColors } from './make-colors.js'
import type { ScenePalette } from './scene.js'

export type SakuraTheme = {
  id: string
  name: string
  // /sakura 后面能用的叫法
  aliases: readonly string[]
  colors: Parameters<typeof makeColors>[0]
  glass: ThemeBackdropGlass
  style: ThemeStyle
  scene: ScenePalette
}

const ROLES = { danger: '#c23b4b', success: '#3f8a5c', warning: '#a8701c', pro: '#8a5cb8' } as const
const TEXT = { 'text-primary': '#2e2226', 'text-secondary': '#5a474d', 'text-muted': '#6e5a60' } as const

export const THEMES: readonly SakuraTheme[] = [
  {
    id: 'peach',
    name: '春樱·桃红',
    aliases: ['peach', '桃红', '粉', '1'],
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
]

export const DEFAULT_THEME = 'peach'

// 按 id、名字或别名找主题，找不到返回 undefined
export const findTheme = (word: string): SakuraTheme | undefined => {
  const w = word.trim().toLowerCase()
  if (!w) return undefined
  return THEMES.find(t => t.id === w || t.name.includes(w) || t.aliases.includes(w))
}
