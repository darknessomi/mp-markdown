function parseMarkdown (content) {
  const { marked } = require('marked')
  return marked.parse(content, { async: false })
}

module.exports = { parseMarkdown }
