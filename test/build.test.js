/** @jest-environment node */
const fs = require('node:fs')
const path = require('node:path')

const dir = 'dev/mp-weixin/components/mp-markdown'
const files = fs.readdirSync(dir, { recursive: true })
  .filter(file => fs.statSync(path.join(dir, file)).isFile())
  .map(file => file.split(path.sep).join('/'))

test('the component ships only the renderer, formatter, Markdown and license', () => {
  expect(files.sort()).toEqual([
    'LICENSE', 'formatter.js', 'index.js', 'index.json', 'index.wxml', 'index.wxss',
    'markdown/index.js', 'node/node.js', 'node/node.json', 'node/node.wxml',
    'node/node.wxss', 'parser.js'
  ])
  const styles = fs.readFileSync(dir + '/node/node.wxss', 'utf8')
  expect(styles).toContain('.md-table')
  expect(styles).toContain('.md-pre .md-code')
  const node = JSON.parse(fs.readFileSync(dir + '/node/node.json', 'utf8'))
  expect(node.usingComponents).toEqual({ node: './node' })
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
