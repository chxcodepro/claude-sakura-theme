// sakura-theme 放在 $.state 里的值：主题面板开没开、当前是哪套主题、角色主题用不用高清立绘
export type ThemeId = string

declare module 'claude-code' {
  interface PluginState {
    'sakura-theme': { isPickerOpen: boolean; current: ThemeId; isHd: boolean }
  }
}
