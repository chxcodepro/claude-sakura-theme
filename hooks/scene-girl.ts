// Claude 娘主题的背景场景：右下角是抱着书的橙发少女立绘（AI 生成后转成矢量，见 girl-art.ts），背景飘着八瓣小花
// 纯矢量，动画只用 <style> 里的 CSS；减少动态效果时人物和小花停在静止位置。
// 另有高清版（makeGirlSceneLayers）：立绘按原图分辨率矢量化，切成几层，每层一个 Svg 叠起来，整幅背景静止

import type { GirlArt } from './girl-art.js'
import { BANDS, FALL_STYLE } from './scene.js'

// 高清立绘：同一张图按原图分辨率矢量化，路径按绘制顺序切成几层，每层一段 <path>，单层不超过 Svg 的字符上限
export type GirlArtLayers = { width: number; height: number; layers: readonly string[] }

export type GirlScenePalette = {
  kind: 'claude-girl'
  art: GirlArt // 人物立绘
  hd?: GirlArtLayers // 高清分层立绘，没有就不提供高清背景
  sky: readonly [string, string, string] // 上、中、下三段背景
  glow: { color: string; opacity: number } // 人物身后的光
  mist: { color: string; opacity: number } // 左下角的雾
  stars?: { color: string; count: number } // 不给就没有星星
  floaters: readonly string[] // 飘落小花（或气泡）的颜色
  floaterCount: number
  // 飘的东西：bloom 是往下飘的八瓣小花（默认），bubble 是往上冒的气泡
  floaterShape?: 'bloom' | 'bubble'
  // 人物右侧出画的比例，默认 0.2；鲸尾这类在右边的特征要保住时调小
  bleed?: number
}

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const n = (v: number) => (Math.round(v * 10) / 10).toString()

// 一朵八瓣小花，一条路径画完：每片花瓣是一段从花心出去再回来的弧
export const BLOOM = (() => {
  let d = ''
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, b = a + Math.PI / 8, c = a - Math.PI / 8
    d += `M0 0Q${n(Math.cos(c) * 7)} ${n(Math.sin(c) * 7)} ${n(Math.cos(a) * 9)} ${n(Math.sin(a) * 9)}Q${n(Math.cos(b) * 7)} ${n(Math.sin(b) * 7)} 0 0Z`
  }
  return d
})()

const GIRL_STYLE = `
@media (max-aspect-ratio: 4/5) { .gw { opacity: 0.35; } }
.up { animation-direction: reverse; }
.br { animation: br 6s ease-in-out infinite alternate; }
@keyframes br { from { transform: translateY(0px); } to { transform: translateY(4px); } }
`

// 人物在场景里的高度（viewBox 1000 高），贴右下角
export const ART_HEIGHT = 640

const HEAD = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMaxYMax slice">'

// 天空、人物身后的光、左下角的雾
const ground = (p: GirlScenePalette) => `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${p.sky[0]}"/>
<stop offset="0.55" stop-color="${p.sky[1]}"/>
<stop offset="1" stop-color="${p.sky[2]}"/>
</linearGradient>
<radialGradient id="glow" cx="0.86" cy="0.7" r="0.42">
<stop offset="0" stop-color="${p.glow.color}" stop-opacity="${p.glow.opacity}"/>
<stop offset="1" stop-color="${p.glow.color}" stop-opacity="0"/>
</radialGradient>
<radialGradient id="mist" cx="0.15" cy="1" r="0.7">
<stop offset="0" stop-color="${p.mist.color}" stop-opacity="${p.mist.opacity}"/>
<stop offset="1" stop-color="${p.mist.color}" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="1600" height="1000" fill="url(#sky)"/>
<rect width="1600" height="1000" fill="url(#glow)"/>
<rect width="1600" height="1000" fill="url(#mist)"/>`

// 人物贴右下角：高 ART_HEIGHT，往右挪一点让右侧出画，脸离中间的聊天区远一些
const place = (p: GirlScenePalette, width: number, height: number) => {
  const scale = ART_HEIGHT / height
  const tx = 1600 - width * scale * (1 - (p.bleed ?? 0.2))
  const ty = 1000 - ART_HEIGHT + 30
  return `translate(${n(tx)} ${n(ty)}) scale(${scale.toFixed(4)})`
}

export const makeGirlScene = (p: GirlScenePalette): string => {
  const rnd = seeded(20261209)
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)]!

  let stars = ''
  for (let i = 0; i < (p.stars?.count ?? 0); i++) {
    const twinkle = i % 4 === 0 ? ` class="tw t${i % 3}"` : ''
    stars += `<circle cx="${n(rnd() * 1600)}" cy="${n(20 + rnd() * 380)}" r="${n(0.8 + rnd() * 1.1)}" fill="${p.stars!.color}" opacity="${n(0.25 + rnd() * 0.4)}"${twinkle}/>`
  }

  // 飘落的八瓣小花，沿用樱花场景的下落和翻转动画
  let floaters = ''
  for (let i = 0; i < p.floaterCount; i++) {
    const [band, restY] = BANDS[i % 3]!
    const x = 60 + rnd() * 1760
    const y = restY + (rnd() - 0.5) * 220
    const bubble = p.floaterShape === 'bubble'
    const fall = `f ${band} d${Math.floor(rnd() * 5)} k${Math.floor(rnd() * 8)}${bubble ? ' up' : ''}`
    const sway = `s w${Math.floor(rnd() * 3)}`
    floaters += `<g transform="translate(${n(x)} ${n(y)})"><g class="${fall}"><g class="${sway}">`
      + (bubble
        ? `<circle r="${n(4 + rnd() * 6)}" fill="none" stroke="${pick(p.floaters)}" stroke-width="1.6" opacity="${n(0.45 + rnd() * 0.35)}"/>`
        : `<path d="${BLOOM}" fill="${pick(p.floaters)}" opacity="${n(0.5 + rnd() * 0.35)}" transform="scale(${n(0.7 + rnd() * 0.7)})"/>`)
      + '</g></g></g>'
  }

  return `${HEAD}
<style>${FALL_STYLE}${GIRL_STYLE}</style>
${ground(p)}
<g>${stars}</g>
<g>${floaters}</g>
<g class="gw"><g transform="${place(p, p.art.width, p.art.height)}"><g class="br">${p.art.body}</g></g></g>
</svg>`
}

// 高清背景：第一层是天空、星星和静止的小花（或气泡），后面每层是一段立绘路径。
// 桌面版把背景里的每个 Svg 都铺满窗口、按顺序叠放，各层的 viewBox 和摆位一样，所以严丝合缝。
// 多个 Svg 的背景桌面版不让动，所以这里本来就不写动画。
// 窗口很窄（竖长）时人物会压到聊天区：只留第一层立绘（大块底色）并调淡，其余几层藏起来。
export const makeGirlSceneLayers = (p: GirlScenePalette): string[] | undefined => {
  const hd = p.hd
  if (hd === undefined) return undefined
  const rnd = seeded(20261212)
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)]!

  let stars = ''
  for (let i = 0; i < (p.stars?.count ?? 0); i++) {
    stars += `<circle cx="${n(rnd() * 1600)}" cy="${n(20 + rnd() * 380)}" r="${n(0.8 + rnd() * 1.1)}" fill="${p.stars!.color}" opacity="${n(0.25 + rnd() * 0.4)}"/>`
  }
  let floaters = ''
  for (let i = 0; i < p.floaterCount; i++) {
    const x = 40 + rnd() * 1520
    const y = 40 + rnd() * 920
    floaters += p.floaterShape === 'bubble'
      ? `<circle cx="${n(x)}" cy="${n(y)}" r="${n(4 + rnd() * 6)}" fill="none" stroke="${pick(p.floaters)}" stroke-width="1.6" opacity="${n(0.45 + rnd() * 0.35)}"/>`
      : `<path d="${BLOOM}" fill="${pick(p.floaters)}" opacity="${n(0.5 + rnd() * 0.35)}" transform="translate(${n(x)} ${n(y)}) scale(${n(0.7 + rnd() * 0.7)})"/>`
  }

  const at = place(p, hd.width, hd.height)
  const figure = hd.layers.map((body, i) => {
    const narrow = i === 0 ? '.gw { opacity: 0.35; }' : '.gw { display: none; }'
    return `${HEAD}<style>@media (max-aspect-ratio: 4/5) { ${narrow} }</style><g class="gw"><g transform="${at}">${body}</g></g></svg>`
  })
  return [`${HEAD}${ground(p)}<g>${stars}</g><g>${floaters}</g></svg>`, ...figure]
}
