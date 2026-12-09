// /sakura 面板的预览卡片：每套主题一张 16:10 的小图。
// 背景是这套主题的场景（静止、简化：花朵画成圆点，立绘换成低分辨率版本），
// 中间叠一个迷你聊天界面，用这套主题自己的面板、气泡、工具行、输入框和强调色。
// 纯矢量、没有动画；加载时算好，画面板时直接用。

import type { ThemeStyle } from 'claude-code'

import type { GirlArt } from './girl-art.js'
import { BLOSSOMS, BRANCH_PATHS, PETAL } from './scene.js'
import type { ScenePalette } from './scene.js'
import { ART_HEIGHT, BLOOM } from './scene-girl.js'
import type { GirlScenePalette } from './scene-girl.js'
import type { AnyScenePalette } from './scenes.js'

// 画在卡片上的大小（CSS 像素）；viewBox 用两倍，坐标好写
export const THUMB_WIDTH = 128
export const THUMB_HEIGHT = 80
const VW = 320
const VH = 200
// 场景原本是 1600×1000，缩到 320×200
const S = VW / 1600

export type ThumbInput = {
  scene: AnyScenePalette
  // 立绘主题用的低分辨率立绘；樱花主题不用
  thumbArt?: GirlArt
  anchors: Record<string, string | undefined>
  accent: string
  glass: { tint?: string; opacity?: number }
  style: ThemeStyle
}

// 消息样式可以是一条规则或一组规则，预览只取第一条
type MessageStyle = NonNullable<ThemeStyle['UserMessage']>
type MessageRule = Exclude<MessageStyle, readonly unknown[]>
const firstRule = (r: MessageStyle | undefined): MessageRule | undefined =>
  r === undefined ? undefined : Array.isArray(r) ? (r as readonly MessageRule[])[0] : (r as MessageRule)

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const n = (v: number) => (Math.round(v * 10) / 10).toString()

// 八位 hex（带透明度）拆成颜色和不透明度两个属性，SVG 里更稳
const paint = (attr: 'fill' | 'stroke', hex: string | undefined, fallback: string): string => {
  const c = hex ?? fallback
  const m = /^#([0-9a-f]{6})([0-9a-f]{2})$/i.exec(c)
  if (!m) return `${attr}="${c}"`
  return `${attr}="#${m[1]}" ${attr}-opacity="${n(parseInt(m[2]!, 16) / 255)}"`
}

const gradients = (p: AnyScenePalette, glowAt: string) => `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${p.sky[0]}"/><stop offset="0.55" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[2]}"/>
</linearGradient>
<radialGradient id="glow" ${glowAt} r="0.45">
<stop offset="0" stop-color="${p.glow.color}" stop-opacity="${p.glow.opacity}"/><stop offset="1" stop-color="${p.glow.color}" stop-opacity="0"/>
</radialGradient>
<radialGradient id="mist" cx="0.18" cy="1" r="0.75">
<stop offset="0" stop-color="${p.mist.color}" stop-opacity="${p.mist.opacity}"/><stop offset="1" stop-color="${p.mist.color}" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="${VW}" height="${VH}" fill="url(#sky)"/>
<rect width="${VW}" height="${VH}" fill="url(#glow)"/>
<rect width="${VW}" height="${VH}" fill="url(#mist)"/>`

const starsOf = (rnd: () => number, stars: { color: string; count: number } | undefined, fromX: number) => {
  let out = ''
  for (let i = 0; i < (stars?.count ?? 0); i++) {
    out += `<circle cx="${n(fromX + rnd() * (VW - fromX))}" cy="${n(4 + rnd() * 80)}" r="${n(0.7 + rnd() * 0.6)}" fill="${stars!.color}" opacity="${n(0.35 + rnd() * 0.4)}"/>`
  }
  return out
}

// 樱花：枝条照原样缩小，每簇花画成几个大一点的圆点，再撒几片静止的花瓣
const sakuraBack = (p: ScenePalette) => {
  const rnd = seeded(20261210)
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)]!
  let branch = `<g transform="scale(${S})" fill="none" stroke="${p.branch}" stroke-linecap="round">`
  for (const [d, w] of BRANCH_PATHS) branch += `<path d="${d}" stroke-width="${w * 1.4}"/>`
  branch += '</g>'
  let blossoms = `<g transform="scale(${S})">`
  for (const [x, y, count] of BLOSSOMS) {
    for (let i = 0; i < Math.ceil(count * 0.6); i++) {
      blossoms += `<circle cx="${n(x + (rnd() - 0.5) * 50)}" cy="${n(y + (rnd() - 0.5) * 36)}" r="${n(12 + rnd() * 8)}" fill="${pick(p.blossoms)}"/>`
    }
  }
  blossoms += '</g>'
  let petals = ''
  for (let i = 0; i < 9; i++) {
    petals += `<path d="${PETAL}" transform="translate(${n(20 + rnd() * 290)} ${n(40 + rnd() * 150)}) rotate(${n(rnd() * 360)}) scale(${n(0.45 + rnd() * 0.3)})" fill="${pick(p.petals)}" opacity="${n(0.6 + rnd() * 0.35)}"/>`
  }
  const moon = p.moon
    ? `<path transform="scale(${S})" d="M1218 128A46 46 0 1 0 1246 210A38 38 0 1 1 1218 128Z" fill="${p.moon.color}" opacity="${p.moon.opacity}"/>`
    : ''
  return gradients(p, 'cx="0.76" cy="0.17"') + starsOf(rnd, p.stars, 140) + moon + branch + blossoms + petals
}

// 立绘：人物照场景里的位置贴右下角，身边撒几朵静止的小花或气泡
const girlBack = (p: GirlScenePalette, art: GirlArt) => {
  const rnd = seeded(20261211)
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)]!
  let floaters = ''
  for (let i = 0; i < 8; i++) {
    const x = 10 + rnd() * 300
    const y = 12 + rnd() * 176
    floaters += p.floaterShape === 'bubble'
      ? `<circle cx="${n(x)}" cy="${n(y)}" r="${n(2 + rnd() * 2.5)}" fill="none" stroke="${pick(p.floaters)}" stroke-width="0.9" opacity="${n(0.55 + rnd() * 0.3)}"/>`
      : `<path d="${BLOOM}" transform="translate(${n(x)} ${n(y)}) scale(${n(0.4 + rnd() * 0.25)})" fill="${pick(p.floaters)}" opacity="${n(0.55 + rnd() * 0.3)}"/>`
  }
  // 和 scene-girl.ts 同一套摆法，只是全部乘上缩放
  const scale = ART_HEIGHT / art.height
  const artW = art.width * scale
  const tx = 1600 - artW * (1 - (p.bleed ?? 0.2))
  const ty = 1000 - ART_HEIGHT + 30
  const figure = `<g transform="scale(${S}) translate(${n(tx)} ${n(ty)}) scale(${scale.toFixed(4)})">${art.body}</g>`
  return gradients(p, 'cx="0.86" cy="0.7"') + starsOf(rnd, p.stars, 0) + floaters + figure
}

// 迷你聊天界面：毛玻璃面板、标题、助手气泡、工具行、用户气泡、输入框和发送键
const mockUi = (i: ThumbInput) => {
  const a = i.anchors
  const st = i.style
  const am = firstRule(st.AssistantMessage)
  const um = firstRule(st.UserMessage)
  const primary = a['text-primary'] ?? '#2e2226'
  const secondary = a['text-secondary'] ?? primary
  const muted = a['text-muted'] ?? secondary
  const line = (x: number, y: number, w: number, color: string, opacity = 1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="5" rx="2.5" fill="${color}" opacity="${opacity}"/>`
  return [
    `<rect x="82" y="10" width="142" height="180" rx="12" ${paint('fill', i.glass.tint, a['surface-1'] ?? '#ffffff')} opacity="${i.glass.opacity ?? 0.6}"/>`,
    line(96, 22, 54, st.Heading?.color ?? i.accent),
    `<rect x="92" y="34" width="122" height="48" rx="10" ${paint('fill', am?.backgroundColor, a['surface-2'] ?? '#ffffff')} ${paint('stroke', am?.borderColor, 'none')}/>`,
    line(102, 45, 96, primary, 0.85),
    line(102, 55, 88, secondary, 0.8),
    line(102, 65, 62, secondary, 0.8),
    `<rect x="92" y="88" width="84" height="16" rx="6" ${paint('fill', st.ToolUse?.backgroundColor, a['surface-1'] ?? '#ffffff')} ${paint('stroke', st.ToolUse?.borderColor, 'none')}/>`,
    `<circle cx="101" cy="96" r="2.6" fill="${i.accent}"/>`,
    line(107, 93.5, 56, st.ToolUse?.color ?? secondary, 0.8),
    `<rect x="132" y="112" width="82" height="26" rx="10" ${paint('fill', um?.backgroundColor, a['surface-2'] ?? '#ffffff')} ${paint('stroke', um?.borderColor, 'none')}/>`,
    line(142, 122.5, 60, um?.color ?? primary, 0.85),
    `<rect x="92" y="152" width="122" height="28" rx="9" ${paint('fill', a['surface-2'], '#ffffff')} ${paint('stroke', muted, '#888888')} stroke-opacity="0.35"/>`,
    line(101, 163.5, 50, muted, 0.6),
    `<circle cx="201" cy="166" r="8" fill="${i.accent}"/>`,
    `<path d="M197 166h7M201 162.5l3.5 3.5l-3.5 3.5" fill="none" stroke="${a['surface-0'] ?? '#ffffff'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  ].join('')
}

export const makeThumb = (i: ThumbInput): string => {
  const p = i.scene
  const back = 'kind' in p && p.kind === 'claude-girl'
    ? girlBack(p, i.thumbArt ?? p.art)
    : sakuraBack(p as ScenePalette)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}" width="${THUMB_WIDTH}" height="${THUMB_HEIGHT}">`
    + `<clipPath id="card"><rect width="${VW}" height="${VH}" rx="14"/></clipPath><g clip-path="url(#card)">${back}${mockUi(i)}</g></svg>`
}
