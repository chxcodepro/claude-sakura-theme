# Claude Sakura Theme · 樱花主题

给 Claude Desktop 用的樱花主题 mod。用 Claude Code 官方的主题接口（`$.theme.set`）写成，不改程序文件，也不注入浏览器扩展，Claude Desktop 更新后照样能用。

## 三套主题

| 主题 | 花色 | 底色 | 强调色 |
| --- | --- | --- | --- |
| 春樱·桃红（默认） | `#ff0090` | 粉色 `#f8bedd` | `#bd106b` |
| 春樱·珊瑚 | `#ff742e` | 杏色 `#f8d6c9` | `#bd4a3a` |
| 暮樱·橘（深色） | `#ff7733` | 暮色褐 `#3f271f` | `#ff7733` |

三套都包括：

- **整套界面配色**：用官方 `makeColors` 从几个基础色生成，通过官方对比度检查。
- **会动的矢量背景**：左上角一枝樱花，花瓣慢慢飘落、翻转；暮樱·橘还有弯月和星星。系统开了「减少动态效果」时，花瓣静止在各自的位置。
- **毛玻璃面板**和**圆角消息气泡**。

## 安装

在终端里的 Claude Code 会话输入：

```
/plugin install sakura-theme --marketplace chxcodepro/claude-sakura-theme
```

或者在命令行里：

```bash
claude plugin install sakura-theme --marketplace chxcodepro/claude-sakura-theme
```

问 `Add marketplace?` 时输入 `y`，再选安装范围（user 表示所有会话都生效）。

在 Claude Desktop 里（`/plugin` 在那里不能用）：点输入框旁边的 **+**，选 **Plugins** → **Add marketplace**，填 `chxcodepro/claude-sakura-theme`，再 **Add plugin**。

装好后新开的会话就会用上主题。

## 使用

| 命令 | 作用 |
| --- | --- |
| `/sakura` | 轮换到下一套 |
| `/sakura 桃红` | 换成春樱·桃红（也可以写 `peach`、`粉`、`1`） |
| `/sakura 珊瑚` | 换成春樱·珊瑚（也可以写 `coral`、`橙`、`2`） |
| `/sakura 橘` | 换成暮樱·橘（也可以写 `dusk`、`暮樱`、`3`） |

选过的主题会记住，之后的会话都用它。

主题只在 Claude Desktop 和手机 App 里显示，终端和编辑器不画主题。春樱两套是浅色主题，暮樱·橘是深色主题，会让会话固定显示为对应的明暗模式。

## 自己改颜色

颜色都在 [`hooks/themes.ts`](hooks/themes.ts)：

- `colors`：传给 `makeColors` 的基础色。`anchors` 是各层底色和文字色，`roles.accent` 是强调色。
- `style`：消息气泡、标题和工具调用行的样式。
- `scene`：背景的天空渐变、枝条、花朵和花瓣颜色。

改完后新开一个会话，或者用 `/sakura` 切换一次，就能看到效果。

## 说明

- `hooks/make-colors.js` 和 `hooks/make-colors.d.ts` 是 Claude Code 的 plugin-authoring skill 自带的生成文件，按官方说明原样复制进来，不要手改。Claude Code 更新后可以换成新版。
- 写成时用的是 Claude Desktop 18.35363.2（Claude Code 2.1.335）。mod 接口还在早期阶段，以后的版本可能会变。
- 这是个人做的社区 mod，不是 Anthropic 官方出品。Claude 和 Claude Desktop 是 Anthropic 的商标。

## 许可

[MIT](LICENSE)
