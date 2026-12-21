const html = require('../../content')
Page({
  data: {
    html,
    showHtml: false,
    markdown: `## 微信小程序富文本

用 **mp-markdown**，在同一页渲染 Markdown 和 HTML。

| 写法 | 效果 |
| --- | --- |
| **粗体** | 强调重点 |
| ~~删除线~~ | 标记修改 |
| \`code\` | 行内代码 |

> 点击 [查看示例](#示例) 跳转到下方标题。

### 示例

1. 标题支持中文锚点
2. 表格支持横向滚动
3. 代码块保留原文

\`\`\`js
const text = '**原文**，不会变成粗体'
\`\`\``,
    tagStyle: {
      table: 'box-sizing: border-box; border-top: 1px solid #dfe2e5; border-left: 1px solid #dfe2e5;',
      th: 'border-right: 1px solid #dfe2e5; border-bottom: 1px solid #dfe2e5;',
      td: 'border-right: 1px solid #dfe2e5; border-bottom: 1px solid #dfe2e5;',
      li: 'margin: 5px 0;'
    }
  },
  toggleHtml () {
    this.setData({ showHtml: !this.data.showHtml })
  },
  load () {
    console.log('dom 树加载完毕')
  },
  ready (e) {
    console.log('ready 事件触发：', e)
  },
  imgtap (e) {
    console.log('imgtap 事件触发：', e)
  },
  linktap (e) {
    console.log('linktap 事件触发：', e)
  }
})
