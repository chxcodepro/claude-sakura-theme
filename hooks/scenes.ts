// 按主题的场景类型选生成器：樱花枝，或角色立绘（Claude 娘、DeepSeek 娘）
import { makeScene } from './scene.js'
import type { ScenePalette } from './scene.js'
import { makeGirlScene, makeGirlSceneLayers } from './scene-girl.js'
import type { GirlScenePalette } from './scene-girl.js'

export type AnyScenePalette = ScenePalette | GirlScenePalette

export const sceneOf = (p: AnyScenePalette): string =>
  'kind' in p ? makeGirlScene(p) : makeScene(p)

// 高清分层背景：只有带高清立绘的角色主题有，其他返回 undefined
export const sceneLayersOf = (p: AnyScenePalette): string[] | undefined =>
  'kind' in p ? makeGirlSceneLayers(p) : undefined
