# 版本记录

## [0.1.2](https://github.com/darknessomi/mp-markdown/compare/v0.1.1...v0.1.2) · 2026-12-21

### 修复

- 修复微信增强编译后，行内代码外的加粗或斜体标记被原样显示的问题。例如，`` **`b`** `` 会正确加粗行内代码，`` [x](y) *`q`* `` 会正确显示链接后的斜体代码。
- 修复加粗标记紧邻 Emoji 时可能失效的问题。例如，`🍀**🌿**🌱` 中的 🌿 会被解析为加粗节点，正文中不再显示星号。

### 升级

从 0.1.1 升级时，执行 `npm install mp-markdown@0.1.2`，然后在微信开发者工具中选择「工具 → 构建 npm」。直接复制组件的项目替换整个 `dist` 目录即可。

本次仅在构建时处理 Marked 拼接的 Unicode 正则和命名反向引用。可继续开启增强编译，无需修改组件调用方式或配置编译排除项。没有新增运行时依赖。

## [0.1.1](https://github.com/darknessomi/mp-markdown/compare/b7ffc06b233182be44e3c0c49e0af5be21b4a4e4...v0.1.1) · 2026-12-21

### 新增

- 提供 `mp-markdown/markdown` 入口和 TypeScript 声明，可直接调用 `parseMarkdown` 将 Markdown 转为 HTML。

### 迁移

- 预构建组件目录从 `dist/mp-weixin` 移至 `dist`。直接复制组件的项目和自动化脚本需更新路径。通过 npm 注册的组件名保持不变。
- Markdown 解析器改为内置，源码构建移除了可选插件机制和纯 HTML 构建选项。组件仍默认解析 HTML，添加 `markdown` 属性后解析 Markdown。

## [0.1.0](https://www.npmjs.com/package/mp-markdown/v/0.1.0) · 2026-12-21

首个正式版本，基于 mp-html 2.5.3，面向原生微信小程序。

- 支持按组件实例选择 Markdown 或 HTML，提供表格横向滚动、中文标题锚点和图片预览。
- 支持通过 `link-mode="event"` 接管链接点击，通过 `text-formatter` 按需接入 Pangu 或自定义排版函数。
