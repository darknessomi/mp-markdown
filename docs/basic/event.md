# 组件事件

在 WXML 中使用 `bind事件名` 绑定处理方法，通过 `event.detail` 读取数据。

```xml
<mp-markdown link-mode="event" content="{{html}}" bind:linktap="onLink" />
```

```js
Page({
  onLink ({ detail }) {
    console.log(detail.href, detail.innerText)
  }
})
```

| 事件 | 触发时机和数据 |
| --- | --- |
| `load` | 节点树已更新，可以调用 [组件方法](../advanced/api.md) |
| `ready` | 渲染完成，返回内容区域的位置和尺寸。使用懒加载时尺寸仍可能变化，可用 `getRect()` 重新获取 |
| `error` | 媒体加载失败，返回来源 `source`、标签属性 `attrs` 和错误信息 `errMsg` |
| `imgtap` | 点击图片，返回图片属性。自行预览时应关闭 `preview-img` |
| `linktap` | 点击链接，返回链接属性和 `innerText`。使用 `link-mode="event"` 由业务处理所有链接。关闭 `copy-link` 只影响外部链接的自动复制 |
| `play`、`pause` | 媒体播放或暂停，返回 `source` 和 `attrs` |
| `fullscreenchange` | 视频切换全屏，返回 `fullScreen`、`direction` 和 `attrs` |
