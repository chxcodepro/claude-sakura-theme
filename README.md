# Claude Sakura Theme · 樱花主题

给 Claude Desktop 用的主题 mod：三套樱花、一套 Claude 娘、两套 DeepSeek 娘，一共六套。用 Claude Code 官方的主题接口（`$.theme.set`）写成，不改程序文件，也不注入浏览器扩展，Claude Desktop 更新后照样能用。

## 六套主题

| # | 主题 | 背景 | 明暗 | 强调色 |
| --- | --- | --- | --- | --- |
| 1 | 春樱·桃红（默认） | 樱花枝，桃红花瓣飘落 | 浅色 | `#bd106b` |
| 2 | 春樱·珊瑚 | 樱花枝，珊瑚色花瓣飘落 | 浅色 | `#bd4a3a` |
| 3 | 暮樱·橘 | 樱花枝、弯月和星星，橘色花瓣飘落 | 深色 | `#ff7733` |
| 4 | Claude娘·可爱 | 右下角立绘（萌系画风），小花飘落 | 浅色 | `#ab4722` |
| 5 | DeepSeek娘·晴·可爱 | 右下角立绘（捧着白米饭），气泡上浮 | 浅色 | `#1f5fae` |
| 6 | DeepSeek娘·夜·可爱 | 右下角立绘（捧着白米饭），冷光、星星、气泡 | 深色 | `#6cb2ff` |

每套都包括：

- **整套界面配色**：用官方 `makeColors` 从几个基础色生成，通过官方对比度检查。
- **会动的矢量背景**：花瓣、小花或气泡慢慢飘动；立绘人物轻轻起伏。系统开了「减少动态效果」时，画面静止。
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

只输入 `/sakura`，输入框上方会出现一行预览卡片。每张画着这套主题的背景，中间叠一个迷你聊天界面（面板、消息气泡、工具行、输入框和发送键都用这套的颜色），一眼就能看出换上后的样子。点卡片下面的名字就换上，当前这套用它的强调色描边。窗口窄、一行放不下时，在卡片上左右滑（触控板横滑，或者按住 Shift 滚动滚轮）。输入框为空时也可以按数字键 `1`–`6` 选。点「关闭」或者发出下一条消息，面板就收起。终端里画不了图，只显示一排按钮；VS Code 不能横向滚动，卡片换行排。

也可以直接带上主题名或编号，比如 `/sakura 橘`、`/sakura 可爱`、`/sakura 大肥鱼`、`/sakura 6`：

| 主题 | 其他叫法 |
| --- | --- |
| 春樱·桃红 | `桃红`、`peach`、`粉`、`1` |
| 春樱·珊瑚 | `珊瑚`、`coral`、`橙`、`2` |
| 暮樱·橘 | `橘`、`dusk`、`暮樱`、`3` |
| Claude娘·可爱 | `可爱`、`cute`、`claude娘`、`4` |
| DeepSeek娘·晴·可爱 | `晴`、`deepseek`、`鲸鱼`、`晴可爱`、`吃白饭`、`5` |
| DeepSeek娘·夜·可爱 | `夜`、`深海`、`夜可爱`、`大肥鱼`、`6` |

选过的主题会记住，之后的会话都用它。`/sakura` 由 mod 自己处理，不会发给模型。

主题只在 Claude Desktop 和手机 App 里显示，终端和编辑器不画主题。每套主题会让会话固定显示为对应的明暗模式。窗口很窄时（比如手机竖屏），立绘会变淡，免得挡住文字。

## 自己改颜色

颜色都在 [`hooks/themes.ts`](hooks/themes.ts)：

- `colors`：传给 `makeColors` 的基础色。`anchors` 是各层底色和文字色，`roles.accent` 是强调色。
- `style`：消息气泡、标题和工具调用行的样式。
- `scene`：背景的颜色、飘动物的颜色和数量。

改完后新开一个会话，或者用 `/sakura` 切换一次，就能看到效果。

## 立绘从哪来

- 官方主题背景只接受纯矢量，所以立绘都是先用 gpt-image-2.6 按提示词生成，再抠掉背景、用 [vtracer](https://github.com/visioncortex/vtracer) 转成折线矢量。
- **Claude 娘**（[`hooks/girl-art.ts`](hooks/girl-art.ts)）：社区里对 Claude 的萌拟人形象，按共同特征（橙色长直发、八瓣花头饰、抱着书的文学少女）写的原创提示词生成，没有使用任何画师的作品，也没有画 Anthropic 的 logo 或吉祥物。随仓库按 MIT 发布。
- **预览卡片**（[`hooks/thumbs.ts`](hooks/thumbs.ts)）：背景按场景简化后静止画出；立绘用同一张图的低分辨率版本（[`hooks/girl-thumbs.ts`](hooks/girl-thumbs.ts)、[`hooks/deepseek-thumbs.ts`](hooks/deepseek-thumbs.ts)），每张卡片 2 万字符以内。
- **DeepSeek 娘**（[`hooks/deepseek-art.ts`](hooks/deepseek-art.ts)）：按流行的「女仆鲸鱼娘」形象生成（萌系画风，捧着一碗白米饭）。这个形象来自上善无形的原创角色「溟月」（蓝色渐变长发、呆毛、鲸鳍、鲸尾），ZipZipPipe 在此基础上加入 DeepSeek 元素并换上女仆装；两位作者都声明按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans) 开放二次创作。因此**这个文件和预览卡片用的 `hooks/deepseek-thumbs.ts` 单独按 CC BY-NC-SA 4.0 发布**：使用时须署名上善无形和 ZipZipPipe，不得用于商业目的，衍生作品须以相同协议共享。详见 [NOTICE.md](NOTICE.md)。

## 说明

- `hooks/make-colors.js` 和 `hooks/make-colors.d.ts` 是 Claude Code 的 plugin-authoring skill 自带的生成文件，按官方说明原样复制进来，不要手改。Claude Code 更新后可以换成新版。
- 写成时用的是 Claude Desktop 18.35363.2（Claude Code 2.1.335）。mod 接口还在早期阶段，以后的版本可能会变。
- 这是个人做的社区 mod，不是 Anthropic 或深度求索的官方出品。Claude、Claude Desktop 是 Anthropic 的商标，DeepSeek 是深度求索的商标。

## 许可

除 `hooks/deepseek-art.ts` 和 `hooks/deepseek-thumbs.ts` 外，代码和其余文件按 [MIT](LICENSE) 发布；这两个文件按 CC BY-NC-SA 4.0 发布，见 [NOTICE.md](NOTICE.md)。
