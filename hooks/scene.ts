// 樱花主题的背景场景生成器：天空渐变、月亮（可选）、左上角的樱花枝、慢慢飘落翻转的花瓣
// 纯矢量，动画只用 <style> 里的 CSS；减少动态效果时花瓣停在各自的位置

export type ScenePalette = {
  sky: readonly [string, string, string] // 上、中、下三段天空
  glow: { color: string; opacity: number } // 右上角的光晕
  mist: { color: string; opacity: number } // 左下角的雾
  moon?: { color: string; opacity: number } // 不给就不画月亮
  stars?: { color: string; count: number } // 不给就没有星星
  branch: string // 枝条颜色
  blossoms: readonly string[] // 枝头花朵的颜色
  center: string // 花心颜色
  petals: readonly string[] // 飘落花瓣的颜色
  petalCount: number
}

// 固定种子的伪随机数，保证每次生成的场景一样
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const n = (v: number) => (Math.round(v * 10) / 10).toString()

export const BRANCH_PATHS = [
  ['M-40 30C80 60 200 110 330 125', 16],
  ['M330 125C430 135 520 160 610 215', 9],
  ['M610 215C650 240 680 270 700 300', 4],
  ['M200 100C230 160 250 200 245 250', 6],
  ['M245 250C240 280 230 300 215 320', 3],
  ['M420 140C450 100 480 80 530 70', 5],
  ['M530 70C560 65 585 60 610 45', 2.5],
  ['M90 55C110 20 140 0 170 -20', 6],
] as const

export const BLOSSOMS = [
  [150, 75, 7], [80, 48, 5], [280, 112, 6], [245, 250, 7], [215, 322, 5], [330, 128, 7],
  [420, 142, 6], [470, 152, 5], [530, 72, 7], [610, 46, 5], [610, 214, 7], [700, 300, 6], [165, -10, 4], [380, 120, 4], [655, 255, 4],
] as const

export const PETAL = 'M0 0C3 -6 11 -7 14 -2C13 4 6 8 0 0Z'
export const BANDS = [['a', 200], ['b', 500], ['c', 800]] as const

// 飘落、翻转、星星明暗的动画，樱花和 Claude 娘两种场景共用
export const FALL_STYLE = `
.f { animation-timing-function: linear; animation-iteration-count: infinite; }
.a { animation-name: fa; }
.b { animation-name: fb; }
.c { animation-name: fc; }
.d0 { animation-duration: 22s; }
.d1 { animation-duration: 26s; }
.d2 { animation-duration: 30s; }
.d3 { animation-duration: 34s; }
.d4 { animation-duration: 38s; }
.k0 { animation-delay: 0s; }
.k1 { animation-delay: -4s; }
.k2 { animation-delay: -9s; }
.k3 { animation-delay: -13s; }
.k4 { animation-delay: -18s; }
.k5 { animation-delay: -22s; }
.k6 { animation-delay: -27s; }
.k7 { animation-delay: -31s; }
@keyframes fa { from { transform: translate(0px, -280px); } to { transform: translate(-240px, 880px); } }
@keyframes fb { from { transform: translate(0px, -580px); } to { transform: translate(-240px, 580px); } }
@keyframes fc { from { transform: translate(0px, -880px); } to { transform: translate(-240px, 280px); } }
.s { transform-box: fill-box; transform-origin: center; animation: sp 5s ease-in-out infinite alternate; }
.w1 { animation-duration: 7s; }
.w2 { animation-duration: 9s; }
@keyframes sp { from { transform: rotate(-35deg) scaleX(1); } to { transform: rotate(55deg) scaleX(0.45); } }
.tw { animation: tw 7s ease-in-out infinite alternate; }
.t1 { animation-duration: 9s; }
.t2 { animation-duration: 11s; }
@keyframes tw { from { opacity: 0.15; } to { opacity: 0.75; } }
`

export const makeScene = (p: ScenePalette): string => {
  const rnd = seeded(20261208)
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)]!

  // 一朵五瓣小花
  const flower = (x: number, y: number, s: number, fill: string, turn: number) => {
    let out = `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${n(s)})" fill="${fill}">`
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 * Math.PI) / 180
      out += `<circle cx="${n(Math.cos(a) * 5.2)}" cy="${n(Math.sin(a) * 5.2)}" r="4.4"/>`
    }
    return `${out}<circle r="1.9" fill="${p.center}"/></g>`
  }

  let branch = `<g fill="none" stroke="${p.branch}" stroke-linecap="round">`
  for (const [d, w] of BRANCH_PATHS) branch += `<path d="${d}" stroke-width="${w}"/>`
  branch += '</g>'

  let blossoms = ''
  for (const [x, y, count] of BLOSSOMS) {
    for (let i = 0; i < count; i++) {
      blossoms += flower(x + (rnd() - 0.5) * 46, y + (rnd() - 0.5) * 34, 0.75 + rnd() * 0.7, pick(p.blossoms), rnd() * 72)
    }
  }

  // 远处的星星，少数几颗缓慢明暗
  let stars = ''
  for (let i = 0; i < (p.stars?.count ?? 0); i++) {
    const twinkle = i % 4 === 0 ? ` class="tw t${i % 3}"` : ''
    stars += `<circle cx="${n(700 + rnd() * 900)}" cy="${n(20 + rnd() * 420)}" r="${n(0.8 + rnd() * 1.1)}" fill="${p.stars!.color}" opacity="${n(0.25 + rnd() * 0.4)}"${twinkle}/>`
  }

  // 飘落的花瓣：外层 g 定静止位置，中层负责下落，内层负责翻转
  let petals = ''
  for (let i = 0; i < p.petalCount; i++) {
    const [band, restY] = BANDS[i % 3]!
    const x = 60 + rnd() * 1760
    const y = restY + (rnd() - 0.5) * 220
    const fall = `f ${band} d${Math.floor(rnd() * 5)} k${Math.floor(rnd() * 8)}`
    const sway = `s w${Math.floor(rnd() * 3)}`
    petals += `<g transform="translate(${n(x)} ${n(y)})"><g class="${fall}"><g class="${sway}">`
      + `<path d="${PETAL}" fill="${pick(p.petals)}" opacity="${n(0.6 + rnd() * 0.35)}" transform="scale(${n(0.8 + rnd() * 0.7)})"/>`
      + '</g></g></g>'
  }

  const moon = p.moon
    ? `<path d="M1218 128A46 46 0 1 0 1246 210A38 38 0 1 1 1218 128Z" fill="${p.moon.color}" opacity="${p.moon.opacity}"/>`
    : ''

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>${FALL_STYLE}</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="${p.sky[0]}"/>
<stop offset="0.55" stop-color="${p.sky[1]}"/>
<stop offset="1" stop-color="${p.sky[2]}"/>
</linearGradient>
<radialGradient id="glow" cx="0.76" cy="0.17" r="0.45">
<stop offset="0" stop-color="${p.glow.color}" stop-opacity="${p.glow.opacity}"/>
<stop offset="1" stop-color="${p.glow.color}" stop-opacity="0"/>
</radialGradient>
<radialGradient id="mist" cx="0.2" cy="1" r="0.75">
<stop offset="0" stop-color="${p.mist.color}" stop-opacity="${p.mist.opacity}"/>
<stop offset="1" stop-color="${p.mist.color}" stop-opacity="0"/>
</radialGradient>
</defs>
<rect width="1600" height="1000" fill="url(#sky)"/>
<rect width="1600" height="1000" fill="url(#glow)"/>
<rect width="1600" height="1000" fill="url(#mist)"/>
<g>${stars}</g>
${moon}
${branch}
<g>${blossoms}</g>
<g>${petals}</g>
</svg>`
}
