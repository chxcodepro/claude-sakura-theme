// sakura-theme 放在 $.state 里的值：主题面板开没开、当前是哪套主题
export type ThemeId = string

declare module 'claude-code' {
  interface PluginState {
    'sakura-theme': { isPickerOpen: boolean; current: ThemeId }
  }
}
