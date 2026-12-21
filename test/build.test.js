/** @jest-environment node */
const fs = require('node:fs')
const vm = require('node:vm')
const assemble = require('../tools/plugin')

test('the HTML-only build contains no Markdown code or styling', () => {
  const files = assemble({ plugins: [], externStyle: '', customElements: [] })
  expect(Object.keys(files)).toHaveLength(10)
  expect(files['formatter.js']).toContain('registerTextFormatter')
  expect(files['index.js']).not.toContain('markdown')
  expect(files['node/node.wxss']).not.toContain('.md-')
})

test('native extensions compose with user styles and custom tags', () => {
  const files = assemble({
    plugins: ['editable', 'audio', 'card', 'emoji', 'highlight', 'latex', 'markdown', 'search', 'style', 'txv-video'],
    externStyle: 'p { color: red }',
    customElements: [{ name: 'ad', attrs: ['unit-id'] }]
  })
  for (const [file, content] of Object.entries(files)) {
    if (file.endsWith('.js')) expect(() => new vm.Script(content, { filename: file })).not.toThrow()
  }
  expect(files['index.js'].indexOf('./markdown/')).toBeLessThan(files['index.js'].indexOf('./editable/'))
  expect(files['node/node.wxml']).toContain('unit-id="{{n.attrs[\'unit-id\']}}"')
  expect(files['node/node.wxml']).toContain('<my-audio ')
  expect(files['node/node.wxml']).not.toContain('<audio ')
  expect(files['node/node.wxss']).toContain('._0 { color: red }')
  expect(files['parser.js']).toContain('"p":"_0"')
  expect(JSON.parse(files['node/node.json']).usingComponents['my-card']).toBe('../card/card')
})

test('distribution has one standalone license and no npm runtime import', () => {
  const dir = 'dev/mp-weixin/components/mp-markdown'
  const entries = fs.readdirSync(dir, { recursive: true })
  expect(entries.filter(file => file.endsWith('LICENSE'))).toEqual(['LICENSE'])
  const notice = fs.readFileSync(dir + '/LICENSE', 'utf8')
  expect(notice).toContain('darknessomi')
  expect(notice).toContain('Jin Yufeng')
  expect(notice).toContain('marked ' + require('marked/package.json').version)
  for (const file of entries.filter(file => /\.(js|wxml|wxss|json)$/.test(file))) {
    const source = fs.readFileSync(dir + '/' + file, 'utf8')
    expect(source).not.toMatch(/MIT License|@license|\/\*!|require\(['"]marked['"]\)|['"]\.\/LICENSE['"]/i)
    expect(source).not.toMatch(/pangu|\.spaceText\(/i)
  }
})
