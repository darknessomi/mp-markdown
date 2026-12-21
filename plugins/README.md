# 微信小程序插件

在 [tools/config.js](../tools/config.js) 的 `plugins` 数组中填写插件名，再执行 `npm run build`。只有选中的插件会进入组件包。

| 插件 | 功能 |
| --- | --- |
| [markdown](markdown/README.md) | 默认随包构建，通过组件的 `markdown` 属性启用 |
| [highlight](highlight/README.md) | 代码高亮、行号和长按复制 |
| [style](style/README.md) | 解析输入 HTML 中的 `<style>` 样式表 |
| [latex](latex/README.md) | 数学公式 |
| [search](search/README.md) | 搜索、标记和跳转 |
| [emoji](emoji/README.md) | 文本表情替换 |
| [audio](audio/README.md) | 自定义音频播放器 |
| [txv-video](txv-video/README.md) | 腾讯视频，需另行注册官方插件 |
| [card](card/README.md) | 商品和联系人卡片 |
| [editable](editable/README.md) | 富文本编辑、撤销和重做 |

自定义插件可从 [模板](template) 开始。`index.js` 定义运行时钩子，`build.js` 定义构建时要引入的模板、方法、样式和组件。如果插件目录包含 `LICENSE`，构建时会合并到组件包的许可文件。
