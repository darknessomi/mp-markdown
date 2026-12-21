# Markdown

默认构建使用 [Marked](https://github.com/markedjs/marked) 18.4.2，版本锁定在 [package.json](../../package.json)。构建时将解析器打包为微信可用的 CommonJS 模块，业务项目无需安装 Marked。

```xml
<mp-markdown markdown use-anchor scroll-table content="{{text}}" />
```

设置 `markdown` 后，`content` 和 `setContent()` 都会解析 Markdown。支持 GFM 表格、删除线、围栏代码块和链接。开启 `use-anchor` 后，可用 `[跳转](#标题)` 跳到 `## 标题`，同名标题依次追加 `-1`、`-2`。

默认样式参考 [github-markdown-css](https://github.com/sindresorhus/github-markdown-css)。可在 `tools/config.js` 的 `externStyle` 中使用 `.md-p`、`.md-table`、`.md-blockquote`、`.md-pre` 和 `.md-code` 等类名。需要语法高亮时一并启用 [highlight](../highlight/README.md)。
