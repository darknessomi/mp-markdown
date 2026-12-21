const path = require('node:path')
const simulate = require('miniprogram-simulate')

wx.getWindowInfo = () => ({ windowWidth: 375 })
wx.getDeviceInfo = () => ({ system: 'iOS' })

const component = simulate.load(path.resolve(__dirname, '../dev/mp-weixin/components/mp-markdown/index'), 'mp-markdown')

function render (source, props = {}) {
  const comp = simulate.render(component, { markdown: true, ...props })
  comp.instance.setContent(source)
  return comp.instance
}

test('Markdown is opt-in and raw HTML keeps its own classes', () => {
  const html = simulate.render(component).instance
  html.setContent('<p class="custom">**原文**</p>')
  expect(html.data.nodes[0].attrs.class).toBe('custom')
  expect(html.getText().trim()).toBe('**原文**')
})

test('HTML keeps inline styles and native media without applying embedded stylesheets', () => {
  const vm = render('<style>p { color: red }</style><p style="font-size:14px">正文</p><audio src="a.mp3"></audio><video><source src="v.mp4"></video>', { markdown: false })
  const [p, audio, video] = vm.data.nodes
  expect(p.attrs.style).toBe('font-size:14px')
  expect(audio).toMatchObject({ name: 'audio', src: ['a.mp3'] })
  expect(video).toMatchObject({ name: 'video', src: ['v.mp4'] })
})

test('Chinese punctuation does not add invisible characters or change code', () => {
  const vm = render('**测试**，成功\n\n`**代码**，`\n\n```js\n**代码**，\n```')
  const [paragraph, inline, block] = vm.data.nodes
  expect(paragraph.children[0].name).toBe('strong')
  expect(paragraph.children[1].text).toBe('，成功')
  expect(inline.children[0].children[0].text).toBe('**代码**，')
  expect(block.children[0].attrs.class).toContain('language-js')
  expect(block.children[0].children[0].text).toBe('**代码**，\n')
})

test('GFM tables, strikethrough, and links use native component nodes', () => {
  const vm = render('| 列 |\n| --- |\n| 内容 |\n\n~~旧~~ [链接](https://example.org)')
  const [table, paragraph] = vm.data.nodes
  expect(table.name).toBe('table')
  expect(table.attrs.class).toContain('md-table')
  expect(paragraph.children[0].name).toBe('del')
  expect(paragraph.children[2].attrs.href).toBe('https://example.org')
})

test('heading links support Chinese, duplicate names, appending, and replacing content', () => {
  const vm = render('# **标题**\n\n[跳转](#标题)\n\n## Hello World', { useAnchor: true })
  const [heading, link, english] = vm.data.nodes
  const target = decodeURIComponent(link.children[0].attrs.href.slice(1))
  expect(vm._ids[target]).toBe(heading.attrs.id)
  expect(heading.attrs.id).toMatch(/^md-anchor-\d+$/)
  expect(english.attrs.id).toBe('hello-world')
  vm.setContent('## 标题', true)
  expect(vm._ids['标题-1']).toBe(vm.data.nodes[3].attrs.id)
  expect(vm._ids['标题-1']).not.toBe(heading.attrs.id)
  vm.setContent('## 新标题')
  expect(Object.keys(vm._ids)).toEqual(['新标题'])
})

test('navigateTo resolves encoded Markdown heading links in the component', async () => {
  const vm = render('## 章节\n\n[跳转](#章节)', { useAnchor: true })
  const [heading, paragraph] = vm.data.nodes
  const link = paragraph.children[0].attrs.href
  await expect(vm.navigateTo(link.slice(1))).resolves.toBeUndefined()
  expect(heading.attrs.id).toBe(vm._ids['章节'])
})

test('whitespace-only Markdown clears the previous render', () => {
  const vm = render('文字')
  vm.setContent('  \n')
  expect(vm.data.nodes).toHaveLength(0)
})

test.each(['普通文字', '[链接](/pages/detail)'])('Markdown list classes survive both render paths for %s', text => {
  const [ol] = render('1. ' + text + '\n   - ' + text).data.nodes
  const li = ol.children[0]
  const ul = li.children.find(child => child.name === 'ul')
  expect(ol.attrs.class).toBe('md-ol')
  expect(li.attrs.class).toBe('md-li')
  expect(ul.attrs.class).toBe('md-ul')
  expect(ul.children[0].attrs.class).toBe('md-li')
})
