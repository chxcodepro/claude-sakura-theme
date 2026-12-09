// 按主题的场景类型选生成器：樱花枝，或角色立绘（Claude 娘、DeepSeek 娘）
import { makeScene } from './scene.js'
import type { ScenePalette } from './scene.js'
import { makeGirlScene } from './scene-girl.js'
import type { GirlScenePalette } from './scene-girl.js'

export type AnyScenePalette = ScenePalette | GirlScenePalette

export const sceneOf = (p: AnyScenePalette): string =>
  'kind' in p && p.kind === 'claude-girl' ? makeGirlScene(p) : makeScene(p as ScenePalette)
