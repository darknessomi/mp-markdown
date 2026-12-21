/** @jest-environment node */
const fs = require('node:fs')

const dir = 'dev/mp-weixin/components/mp-markdown'
const files = fs.readdirSync(dir)

test('the component ships only the renderer, formatter, Markdown and license', () => {
  expect(files.sort()).toEqual([
    'LICENSE', 'formatter.js', 'index.js', 'index.json', 'index.wxml', 'index.wxss',
    'markdown.js', 'node.js', 'node.json', 'node.wxml', 'node.wxss', 'parser.js'
  ])
  const styles = fs.readFileSync(dir + '/node.wxss', 'utf8')
  expect(styles).toContain('.md-table')
  expect(styles).toContain('.md-pre .md-code')
  for (const name of ['index', 'node']) {
    const component = JSON.parse(fs.readFileSync(dir + '/' + name + '.json', 'utf8'))
    expect(component.usingComponents).toEqual({ node: './node' })
  }
})

test('the standalone Markdown entry converts text to HTML without a WeChat runtime', () => {
  const { parseMarkdown } = require('../dev/mp-weixin/components/mp-markdown/markdown')
  expect(parseMarkdown('## 标题\n\n**正文**')).toBe('<h2>标题</h2>\n<p><strong>正文</strong></p>\n')
  expect(parseMarkdown('')).toBe('')
})

test('the component distributes third-party notices separately and needs no npm imports', () => {
  const notice = fs.readFileSync(dir + '/LICENSE', 'utf8')
  expect(notice).toContain('darknessomi')
  expect(notice).toContain('Jin Yufeng')
  expect(notice).toContain('github-markdown-css')
  expect(notice).toContain('marked ' + require('marked/package.json').version)
  for (const file of files.filter(file => file !== 'LICENSE')) {
    const source = fs.readFileSync(dir + '/' + file, 'utf8')
    expect(source).not.toMatch(/MIT License|@license|\/\*!|require\(['"](?!\.)|['"]\.\/LICENSE['"]/i)
    expect(source).not.toMatch(/pangu|\.spaceText\(/i)
  }
})
