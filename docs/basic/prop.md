# 组件属性

布尔属性写成 `selectable` 表示开启。关闭默认开启的属性时使用 `copy-link="{{false}}"`。

| 属性 | 默认值 | 说明 |
| --- | --- | --- |
| `content` | 空字符串 | 需要渲染的内容 |
| `markdown` | `false` | 使用 [Markdown 插件](../../plugins/markdown/README.md) 解析输入 |
| `container-style` | 空字符串 | 容器行内样式，例如 `padding: 16px` |
| `tag-style` | 空对象 | 标签名到行内样式的映射，例如 `{p: 'line-height:1.8'}`，需在传入内容前设置 |
| `domain` | 空字符串 | 用于补全资源路径的主域名，含协议。不会拼接链接的 `href` |
| `copy-link` | `true` | 点击外部链接时复制到剪贴板，可关闭后在 `linktap` 中接管 |
| `error-img` | 空字符串 | 图片加载失败时的占位图片，路径不拼接 `domain` |
| `loading-img` | 空字符串 | 图片加载中的占位图片，路径不拼接 `domain` |
| `lazy-load` | `false` | 图片懒加载 |
| `preview-img` | `true` | 点击图片时预览。传入字符串 `all` 可将 Base64 图片也纳入预览列表 |
| `show-img-menu` | `true` | 长按图片时显示菜单 |
| `pause-video` | `true` | 开始播放视频时自动暂停其他视频 |
| `scroll-table` | `false` | 为非行内表格添加独立横向滚动区域 |
| `selectable` | 关闭 | 允许选择文本。iOS 上可尝试 `force`，部分行内布局和文字装饰可能变化 |
| `set-title` | `true` | 把 HTML 的 `<title>` 设置为页面标题 |
| `use-anchor` | 关闭 | 启用锚点。传入数字可指定纵向偏移量，单位为 px |

若需要对所有文章使用同一组样式，可在 [构建配置](../../tools/config.js) 中设置 `externStyle`。行内样式直接生效，传入的 HTML 中若有 `<style>` 标签则需启用 [style 插件](../../plugins/style/README.md)。
