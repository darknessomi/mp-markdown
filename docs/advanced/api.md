# 组件实例

为组件设置 `id`，在页面的 `onReady` 中获取实例。

```xml
<mp-markdown id="article" markdown use-anchor />
```

```js
Page({
  onReady () {
    const article = this.selectComponent('#article')
    article.setContent('## 目录\n\n第一段')
    article.setContent('第二段', true)
  }
})
```

| 方法或属性 | 用法 |
| --- | --- |
| `setContent(text, append = false)` | 替换内容。传入 `true` 会单独解析本次输入并追加节点。每次调用都会重新触发加载流程，请避免在 `load` 或 `ready` 中无条件调用 |
| `getText()` | 取出已解析的纯文本，建议在 `load` 后调用 |
| `getRect()` | 返回 Promise，解析为富文本区域的位置和尺寸 |
| `navigateTo(id, offset)` | 启用 `use-anchor` 后跳转到指定 ID。省略 ID 回到顶部，偏移量单位为 px。建议在 `ready` 后调用并处理 Promise 失败 |
| `in(page, selector, scrollTop)` | 把锚点跳转限制在纵向 `scroll-view` 内，依次传入页面实例、选择器和绑定 `scroll-top` 的数据字段名 |
| `imgList` | 图片预览 URL 数组，可替换某项为高清图地址。请保留原顺序和长度，以免点击位置错位 |
| `pauseMedia()` | 暂停组件内播放的媒体 |
| `setPlaybackRate(rate)` | 设置媒体播放倍速，例如 `1.5` |
