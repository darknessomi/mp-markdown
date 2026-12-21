# mp-markdown

[darknessomi](https://github.com/darknessomi) 开发和维护的原生微信小程序富文本组件，支持 Markdown 和 HTML。可直接复制到微信小程序中使用，支持表格横向滚动、中文标题锚点、图片预览和代码块。

[预构建组件](dist/mp-weixin) 默认包含 Markdown 插件。页面可同时显示两种格式的内容，按组件实例选择解析方式。

## 版本信息

| 项目 | 版本 |
| --- | --- |
| 当前版本 · mp-markdown | **0.1.0** |
| 上游基线 · [mp-html](https://github.com/jin-yufeng/mp-html/tree/v2.5.3) | 2.5.3 |
| Markdown 解析器 · [Marked](https://github.com/markedjs/marked/releases/tag/v18.4.2) | 18.4.2 |

## 直接使用

把 `dist/mp-weixin` 整个目录复制到小程序源码目录下，改名为 `components/mp-markdown`。组件已包含解析器，无需在小程序内安装 npm 依赖。

在页面 JSON 或 `app.json` 的 `usingComponents` 中注册组件。已有项目可以继续用 `mp-html` 作为注册名，保留原有 WXML 标签。

```json
{
  "usingComponents": {
    "mp-markdown": "/components/mp-markdown/index"
  }
}
```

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

- `use-anchor` 启用标题跳转，例如 `[返回说明](#使用说明)`。
- `scroll-table` 允许宽表格单独横向滚动。
- `selectable` 开启长按选择文本。
- 接收流式 Markdown 时，按批次更新累计的完整文本。单独追加未闭合的代码块或表格会把一段内容拆成多次独立解析。

完整接口见 [属性](docs/basic/prop.md)、[事件](docs/basic/event.md) 和 [实例方法](docs/advanced/api.md)。

## 自定义组件包

使用 Node.js 22.18+，建议使用 Node.js 24。在仓库根目录运行：

```sh
npm ci
npm run build
```

编辑 [tools/config.js](tools/config.js) 后重新构建。下面的配置保留 Markdown，启用代码高亮，并调整段落行距。

```js
module.exports = {
  plugins: ['markdown', 'highlight'],
  externStyle: 'p { line-height: 1.8 }',
  customElements: []
}
```

只渲染 HTML 时可将 `plugins` 设为 `[]`，构建结果将不包含 Marked。可选功能见 [插件列表](plugins/README.md)。

## 本地开发

| 命令 | 用途 |
| --- | --- |
| `npm run build` | 生成可直接复制的 `dist/mp-weixin`，覆盖旧构建 |
| `npm run dev` | 生成微信开发者工具示例 `dev/mp-weixin` |
| `npm run watch` | 监听源码、插件和配置变化，重新生成示例 |
| `npm test` | 构建示例并运行组件、解析器和构建测试 |
| `npm run lint`、`npm run lintcss` | 检查 JavaScript 和 WXSS |

保留 `build:weixin`、`dev:weixin` 和 `watch:weixin` 命令。首次在微信开发者工具中导入 `dev/mp-weixin` 时，选择有权限的 AppID。本地配置不提交，重新构建示例时会保留。

组件源码在 [src/miniprogram](src/miniprogram)，示例源码在 [tools/demo/miniprogram](tools/demo/miniprogram)。修改源码后重新生成正式包，避免直接编辑 `dist`。升级 Marked 时更新 `package.json` 和锁文件，运行测试并在目标微信客户端复测。旧版 JavaScript 引擎可能缺少 Marked 使用的 Unicode 正则、`Array.prototype.at` 或 `Object.hasOwn`。

## 致谢

- 感谢 [Jin Yufeng](https://github.com/jin-yufeng) 和 [mp-html](https://github.com/jin-yufeng/mp-html) 的贡献者。本项目沿用了 mp-html 的 HTML 解析器、原生组件和插件体系。
- 感谢 [Marked](https://github.com/markedjs/marked) 提供 Markdown 解析器，以及 [github-markdown-css](https://github.com/sindresorhus/github-markdown-css) 提供排版样式参考。

## 许可证

本项目采用 [MIT 许可证](LICENSE)，保留原项目的版权声明。构建时，组件和已启用插件的许可文本会合并到 [dist/mp-weixin/LICENSE](dist/mp-weixin/LICENSE)。运行时代码不引用该文件，复制或分发组件源码时请保留它。
