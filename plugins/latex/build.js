module.exports = {
  import: 'katex.css',
  handler (file, content) {
    return file === 'node/node.wxml'
      ? content.replace(/(n.?)\.name==='a'\|\|/g, "$1.name==='a'||$1.l||")
      : content
  }
}
