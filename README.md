# mp-markdown

原生微信小程序 Markdown 与 HTML 富文本组件。支持表格横向滚动、中文标题锚点、图片预览和代码块，可从 [npm](https://www.npmjs.com/package/mp-markdown) 安装或直接复制使用。

**支持按需接入 [Pangu 中英文排版](#pangu-中英文排版)**。组件先解析 Markdown，再给正文加空格。例如 `支持**微信SDK**和HTML` 显示为“支持**微信 SDK**和 HTML”，加粗范围保持不变，链接和代码也保留原文。

[预构建组件](https://github.com/darknessomi/mp-markdown/tree/master/dist) 内置 HTML 和 Markdown 解析器。每个实例可以独立选择解析模式和排版函数。Pangu 不随组件打包。

## 版本信息

| 项目 | 版本 |
| --- | --- |
| 上游基线 · [mp-html](https://github.com/jin-yufeng/mp-html/tree/v2.5.3) | 2.5.3 |
| Markdown 解析器 · [Marked](https://github.com/markedjs/marked/releases/tag/v18.4.2) | 18.4.2 |

各版本的变更和升级步骤见[版本记录](https://github.com/darknessomi/mp-markdown/blob/master/CHANGELOG.md)。

## 安装与注册

在小程序的 `package.json` 所在目录安装组件，然后在微信开发者工具中选择「工具 → 构建 npm」。

```sh
npm install mp-markdown
```

在页面 JSON 或 `app.json` 的 `usingComponents` 中注册组件。已有项目可以继续用 `mp-html` 作为注册名，保留原有 WXML 标签。

```json
{
  "usingComponents": {
    "mp-markdown": "mp-markdown"
  }
}
```

也可以直接复制整个 `dist` 到小程序的 `components/mp-markdown` 目录，把注册路径改为 `/components/mp-markdown/index`。两种方式都已包含解析器。

## 基本用法

在页面 JS 中准备内容。

```js
Page({
  data: {
    article: '## 使用说明\n\n支持 **加粗**、表格和代码块。',
    footer: '<p style="color: #666">更新于今天</p>'
  }
})
```

在 WXML 中为 Markdown 内容添加 `markdown` 属性。省略时按 HTML 解析。

```xml
<mp-markdown id="article" markdown use-anchor scroll-table content="{{article}}" />
<mp-markdown content="{{footer}}" />
```

- 支持 GFM 表格、删除线、围栏代码块和链接。`use-anchor` 启用标题跳转，例如 `[返回说明](#使用说明)`。同名标题依次追加 `-1`、`-2`。
- `scroll-table` 允许宽表格单独横向滚动。
- `selectable` 开启长按选择文本。
- 接收流式 Markdown 时，按批次更新累计的完整文本。单独追加未闭合的代码块或表格会把一段内容拆成多次独立解析。

完整接口见 [属性](https://github.com/darknessomi/mp-markdown/blob/master/docs/basic/prop.md)、[事件](https://github.com/darknessomi/mp-markdown/blob/master/docs/basic/event.md) 和 [实例方法](https://github.com/darknessomi/mp-markdown/blob/master/docs/advanced/api.md)。

## 单独解析 Markdown

需要 HTML 字符串时，可在小程序或 Node.js 测试中直接使用 `mp-markdown/markdown`。它和组件共用同一版 Marked，无需创建组件实例。

```js
const { parseMarkdown } = require('mp-markdown/markdown')
const html = parseMarkdown('**正文**') // '<p><strong>正文</strong></p>\n'
```

TypeScript 和 ES 模块可写成 `import { parseMarkdown } from 'mp-markdown/markdown'`。直接复制组件时使用 `./components/mp-markdown/markdown`。

`parseMarkdown(source)` 同步返回 HTML，保留输入中的 HTML 标签。标题锚点、节点样式和文本排版由组件在后续渲染时处理。

## 接管链接点击

默认的 `link-mode="default"` 会先触发 `linktap`，再执行页面跳转、锚点跳转或外链复制。若只想关闭外链复制，设置 `copy-link="{{false}}"` 即可。

业务自行处理链接时，设置 `link-mode="event"`。Markdown 和 HTML 链接都只触发 `linktap`，即使开启 `copy-link` 或 `use-anchor` 也不会自动复制或跳转。

```xml
<mp-markdown markdown link-mode="event" content="{{article}}" bind:linktap="onLink" />
```

```js
Page({
  data: { article: '[查看详情](/pages/detail/index)' },
  onLink ({ detail }) {
    const { href, innerText } = detail
    console.log(innerText, href)
    if (href === '/pages/detail/index') wx.navigateTo({ url: href })
  }
})
```

## Pangu 中英文排版

正文中的中文、英文和数字可以自动留出间距。排版默认关闭，按实例启用。

| Markdown 输入 | 启用 Pangu 后的显示效果 |
| --- | --- |
| `微信小程序支持Markdown和HTML` | 微信小程序支持 Markdown 和 HTML |
| `建议**每3个月**更新SDK` | 建议**每 3 个月**更新 SDK |
| `[版本V2](/pages/detail/index)` | 链接文字仍为“版本V2”，跳转地址不变 |
| ``调用 `wx.request` 获取JSON`` | 调用 `wx.request` 获取 JSON |

### 接入 Pangu 11

在小程序项目中安装 [Pangu](https://github.com/vinta/pangu.js)，用 esbuild 把纯文本入口 `pangu/shared` 编译为微信可加载的 CommonJS 文件。首次安装或升级 Pangu 后执行以下命令。

```sh
npm install -D pangu@11 esbuild
npx esbuild pangu/shared --bundle --platform=neutral --format=cjs --target=es2018 --outfile=vendor/pangu.js
```

在 `app.js` 顶层、首次渲染前注册。直接复制组件时，将第一行的模块路径改为 `./components/mp-markdown/formatter`。

```js
const { registerTextFormatter } = require('mp-markdown/formatter')
const pangu = require('./vendor/pangu').default

registerTextFormatter('pangu', text => pangu.spaceText(text))
```

用 `text-formatter` 选择排版函数。首次渲染、更新 `content` 和调用 `setContent()` 时都会应用当前函数。切换名称会重新解析 `content` 属性中的原文。

```xml
<mp-markdown markdown content="{{article}}" />
<mp-markdown markdown text-formatter="pangu" content="{{article}}" />
```

### 使用自定义排版函数

也可以注册自己的同步函数，无需安装 Pangu。下面的示例把正文中的 `github` 统一写成 `GitHub`。可同时注册多个函数，每个组件按名称选择一个。

```js
const { registerTextFormatter } = require('mp-markdown/formatter')

registerTextFormatter('brand', text => text.replace(/\bgithub\b/gi, 'GitHub'))
```

```xml
<mp-markdown markdown text-formatter="brand" content="在 **github** 上查看源码" />
```

### 排版范围

- Markdown 和 HTML 解析完成后，逐个处理正文文本节点，保留节点两端的空白。加粗、列表、表格中的文字都能排版。链接内文字、代码、预格式化文本、图片、属性和锚点保持不变。
- 函数接收字符串并同步返回字符串，返回值只作为文本显示。未指定、未注册、函数抛错或返回非字符串时保留原文。
- 不跨节点补空格。例如 `支持**JS**和HTML` 中的 `JS` 两侧仍需在原文中留空格。解析器未识别的强调语法也不会被重新解析。

## 从小程序自定义样式

用 `container-style` 设置基础排版，用 `tag-style` 覆盖标签样式。将样式与内容一起初始化，无需修改 npm 构建产物。下例去掉段落间距、引用装饰和删除线，并让宽表格单独滚动。

```js
Page({
  data: {
    article: '正文与 **加粗**　~~原文~~\n\n> 引用文字\n\n1. 第一层\n   - 第二层',
    body: 'font-size:18px;color:#0D1119;line-height:1.9;letter-spacing:0.25px;height:fit-content',
    tags: {
      p: 'margin:0',
      blockquote: 'margin:0;padding:0;border-left:none;color:inherit',
      del: 'text-decoration:none',
      strong: 'font-weight:600',
      table: 'width:max-content;max-width:none;overflow:visible'
    }
  }
})
```

```xml
<view class="article">
  <mp-markdown markdown scroll-table container-style="{{body}}" tag-style="{{tags}}" content="{{article}}" />
</view>
```

列表标记和嵌套关系需要选择器。Markdown 模式下，普通列表和带链接的列表都提供 `.md-ol`、`.md-ul`、`.md-li`。在 `app.wxss` 中用外层类名限制样式范围。

```css
.article .md-li::marker {
  letter-spacing: -1px;
}

.article .md-ol .md-ul {
  list-style-type: circle;
}
```

如果外层 `.article` 位于自定义组件内部，可在该组件设置 `options: { addGlobalClass: true }`，或把 `.article` 放到页面上包住整个组件。不同客户端对 `::marker` 的支持可能有差异，上线前请在目标机型确认。

## 本地开发

本地开发和 CI 统一使用 Node.js 24（至少 24.15.0）。在项目目录执行 `nvm use` 或 `fnm use`，即可按 [`.nvmrc`](https://github.com/darknessomi/mp-markdown/blob/master/.nvmrc) 选择 Node.js 版本。

```sh
git clone https://github.com/darknessomi/mp-markdown.git
cd mp-markdown
npm ci
npm run build
```

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 生成可直接复制的 `dist`，覆盖旧构建 |
| `npm run dev` | 生成微信开发者工具示例 `dev/mp-weixin` |
| `npm run watch` | 监听组件源码、构建脚本和示例内容变化，重新生成示例 |
| `npm test` | 构建示例和测试专用的 `pangu/shared`，运行组件、排版、解析器和构建测试 |
| `npm run lint`、`npm run lintcss` | 检查 JavaScript 和 WXSS |

保留 `build:weixin`、`dev:weixin` 和 `watch:weixin` 命令。首次在微信开发者工具中导入 `dev/mp-weixin` 时，选择有权限的 AppID。本地配置不提交，重新构建示例时会保留。

组件源码在 [src/miniprogram](https://github.com/darknessomi/mp-markdown/tree/master/src/miniprogram)，示例源码在 [tools/demo/miniprogram](https://github.com/darknessomi/mp-markdown/tree/master/tools/demo/miniprogram)。开启 `markdown` 时，组件先用 Marked 转换输入，再由同一个 HTML 解析器生成节点。默认样式位于 [node.wxss](https://github.com/darknessomi/mp-markdown/blob/master/src/miniprogram/node.wxss)。修改源码后重新生成正式包，避免直接编辑 `dist`。

微信开发者工具可保持增强编译。构建时，[`tools/marked-compat.js`](tools/marked-compat.js) 只处理 Marked 拼接正则时用到的 Unicode 标点、符号和命名反向引用，避免行内代码或 Emoji 周围的加粗、斜体失效。其余语法仍由开发者工具处理。

升级 Marked 时更新 `package.json` 和锁文件，核对正则规则，运行测试并在目标微信客户端复测。旧版 JavaScript 引擎可能缺少 `Array.prototype.at` 或 `Object.hasOwn` 等 API。

## 致谢

- 感谢 [Jin Yufeng](https://github.com/jin-yufeng) 和 [mp-html](https://github.com/jin-yufeng/mp-html) 的贡献者。本项目沿用了 mp-html 的 HTML 解析器和原生组件。
- 感谢 [Marked](https://github.com/markedjs/marked) 提供 Markdown 解析器，以及 [github-markdown-css](https://github.com/sindresorhus/github-markdown-css) 提供排版样式参考。

## 许可证

本项目采用 [MIT 许可证](https://github.com/darknessomi/mp-markdown/blob/master/LICENSE)，保留原项目的版权声明。构建时，组件、Marked 和 github-markdown-css 的许可文本会合并到 [dist/LICENSE](https://github.com/darknessomi/mp-markdown/blob/master/dist/LICENSE)。运行时代码不引用该文件，复制或分发组件源码时请保留它。
