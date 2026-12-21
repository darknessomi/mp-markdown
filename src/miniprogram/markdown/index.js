const styledTags = new Set(['p', 'ol', 'ul', 'li', 'table', 'tr', 'td', 'th', 'blockquote', 'pre', 'code'])

function parseMarkdown (content) {
  const { marked } = require('marked')
  return marked.parse(content, { async: false })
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

function applyMarkdownNode (node, vm) {
  if (vm.data.useAnchor) {
    const ids = vm._ids
    if (!node.attrs.id && /^h[1-6]$/.test(node.name)) {
      node.attrs.id = headingId(vm.getText(node.children), ids)
    }
    const id = node.attrs.id
    if (id) {
      // 中文等特殊字符无法直接用于微信节点选择器。
      ids[id] = /^[a-zA-Z_][\w-]*$/.test(id) && !id.startsWith('md-anchor-')
        ? id
        : 'md-anchor-' + vm._anchorIndex++
      node.attrs.id = ids[id]
    }
  }
  if (styledTags.has(node.name)) {
    node.attrs.class = ('md-' + node.name + ' ' + (node.attrs.class || '')).trim()
  }
}

module.exports = { parseMarkdown, applyMarkdownNode }
