const { marked } = require('marked')
const styledTags = new Set(['p', 'ol', 'ul', 'li', 'table', 'tr', 'td', 'th', 'blockquote', 'pre', 'code'])

function Markdown (vm) {
  this.vm = vm
  this.index = 0
  vm._ids = Object.create(null)
}

Markdown.prototype.onUpdate = function (content, config, append) {
  // 高亮等插件会嵌套调用解析器，只有整篇替换才清空锚点。
  if (append === false) {
    this.vm._ids = Object.create(null)
    this.index = 0
  }
  if (this.vm.data.markdown) return marked.parse(content, { async: false })
}

// 保留旧版标题链接的大小写、标点和重复标题处理规则。
function headingId (text, ids) {
  const slug = text.toLowerCase().trim()
    .replace(/[\u2000-\u206f\u2e00-\u2e7f\\'!"#$%&()*+,./:;<=>?@[\]^`{|}~]/g, '')
    .replace(/\s/g, '-')
  let id = slug
  let suffix = 0
  while (id in ids) id = slug + '-' + ++suffix
  return id
}

Markdown.prototype.onParse = function (node, parser) {
  if (!parser.options.markdown || !node.attrs) return
  if (parser.options.useAnchor) {
    const ids = this.vm._ids
    if (!node.attrs.id && /^h[1-6]$/.test(node.name)) {
      node.attrs.id = headingId(this.vm.getText(node.children), ids)
    }
    const id = node.attrs.id
    if (id) {
      // 中文等特殊字符无法直接用于微信节点选择器。
      ids[id] = /^[a-zA-Z_][\w-]*$/.test(id) && !id.startsWith('md-anchor-')
        ? id
        : 'md-anchor-' + this.index++
      node.attrs.id = ids[id]
    }
  }
  if (styledTags.has(node.name)) {
    node.attrs.class = ('md-' + node.name + ' ' + (node.attrs.class || '')).trim()
  }
}

module.exports = Markdown
