const path = require('node:path')
const simulate = require('miniprogram-simulate')
const pangu = require('../dev/pangu').default
const { registerTextFormatter } = require('../dev/mp-weixin/components/mp-markdown/formatter')

wx.getWindowInfo = () => ({ windowWidth: 375 })
wx.getDeviceInfo = () => ({ system: 'iOS' })

const component = simulate.load(path.resolve(__dirname, '../dev/mp-weixin/components/mp-markdown/index'), 'mp-markdown')
registerTextFormatter('pangu', text => pangu.spaceText(text))

function render (content, textFormatter, props = {}) {
  return simulate.render(component, { markdown: true, textFormatter, content, ...props })
}

test('instances select independent formatters on initial render, updates and append', async () => {
  registerTextFormatter('names', text => text.replace('iphone', 'iPhone'))
  const a = render('复查CT和iphone', 'pangu')
  const b = render('复查CT和iphone', 'names')
  expect(a.instance.getText().trim()).toBe('复查 CT 和 iphone')
  expect(b.instance.getText().trim()).toBe('复查CT和iPhone')
  a.setData({ content: '**复查CT**与iphone' })
  await simulate.sleep(20)
  expect(a.instance.getText().trim()).toBe('复查 CT与 iphone')
  a.instance.setContent('复查MRI', true)
  expect(a.instance.getText().trim()).toBe('复查 CT与 iphone\n复查 MRI')
  a.setData({ textFormatter: 'names' })
  await simulate.sleep(20)
  expect(a.instance.getText().trim()).toBe('复查CT与iPhone')
  a.setData({ textFormatter: '' })
  await simulate.sleep(20)
  expect(a.instance.getText().trim()).toBe('复查CT与iphone')
  expect(b.instance.getText().trim()).toBe('复查CT和iPhone')
})

test('Pangu is opt-in and keeps the original emphasis boundaries', () => {
  const content = '微信小程序支持Markdown和HTML\n\n建议**每3个月**复查CT'
  const plain = render(content, '').instance
  const formatted = render(content, 'pangu').instance
  expect(plain.getText().trim()).toBe('微信小程序支持Markdown和HTML\n建议每3个月复查CT')
  expect(formatted.getText().trim()).toBe('微信小程序支持 Markdown 和 HTML\n建议每 3 个月复查 CT')
  expect(formatted.data.nodes[1].children).toMatchObject([
    { text: '建议' },
    { name: 'strong', children: [{ text: '每 3 个月' }] },
    { text: '复查 CT' }
  ])
})

test('streamed Markdown is parsed from the latest source before Pangu runs', async () => {
  const comp = render('支持**微信SDK', 'pangu')
  comp.setData({ content: '支持**微信SDK**和HTML' })
  await simulate.sleep(20)
  expect(comp.instance.data.nodes[0].children).toMatchObject([
    { text: '支持' },
    { name: 'strong', children: [{ text: '微信 SDK' }] },
    { text: '和 HTML' }
  ])
})

test('Pangu formats lists and table cells without changing their structure', () => {
  const content = '1. 使用WiFi和5G\n   - iOS设备\n\n|项目A|时间|\n|---|---|\n|复查CT|第3周|'
  const vm = render(content, 'pangu').instance
  const [list, table] = vm.data.nodes
  expect(list.name).toBe('ol')
  expect(vm.getText([list]).trim()).toBe('使用 WiFi 和 5G\niOS 设备')
  expect(table.name).toBe('table')
  expect(vm.getText([table]).trim()).toBe('项目 A\t时间\t\n复查 CT\t第 3 周')
  const structure = nodes => JSON.stringify(nodes, (key, value) => key === 'text' ? '' : value)
  expect(structure(vm.data.nodes)).toBe(structure(render(content, '').instance.data.nodes))
})

test('Pangu preserves links, image attributes, inline code and fenced code', () => {
  const src = '[维生素B12](/pages/search/search?q=维生素B12) 与 `代码A1` 获取JSON\n\n```js\n使用SDK\n```\n\n![图CT](/image.png "标题A")'
  const [paragraph, block, image] = render(src, 'pangu').instance.data.nodes
  const [link, space, code, text] = paragraph.children
  expect(link.attrs.href).toBe('/pages/search/search?q=' + encodeURIComponent('维生素B12'))
  expect(link.children[0].text).toBe('维生素B12')
  expect(space.text).toBe(' 与 ')
  expect(code.children[0].text).toBe('代码A1')
  expect(text.text).toBe(' 获取 JSON')
  expect(block.children[0].children[0].text).toBe('使用SDK\n')
  expect(image.children[0].attrs).toMatchObject({ src: '/image.png', alt: '图CT', title: '标题A' })
})

test('Pangu changes visible headings without changing their original link targets', () => {
  const vm = render('## 第1章\n\n[看第1章](#第1章)\n\n## 第1章', 'pangu', { useAnchor: true }).instance
  const [heading, paragraph, duplicate] = vm.data.nodes
  const link = paragraph.children[0]
  expect(vm.getText([heading]).trim()).toBe('第 1 章')
  expect(vm.getText([link])).toBe('看第1章')
  expect(vm._ids[decodeURIComponent(link.attrs.href.slice(1))]).toBe(heading.attrs.id)
  expect(vm._ids['第1章-1']).toBe(duplicate.attrs.id)
})

test('Pangu processes individual text nodes in Markdown and HTML', () => {
  const vm = render('复查**CT**和MRI', 'pangu').instance
  expect(vm.getText().trim()).toBe('复查CT和 MRI')
  const html = '<p>使用SDK <a href="/v1"><b>第1章</b></a> 和HTML</p><pre><span>源码A</span></pre>'
  expect(render(html, 'pangu', { markdown: false }).instance.getText().trim()).toBe('使用 SDK 第1章 和 HTML\n源码A')
})

test('unselected, missing, throwing and non-string formatters preserve text', () => {
  registerTextFormatter('throws', () => { throw new Error('bad text') })
  registerTextFormatter('invalid', () => null)
  registerTextFormatter('async', async () => 'async')
  for (const name of ['', 'missing', 'constructor', 'throws', 'invalid', 'async']) {
    expect(render('**原文**', name).instance.getText().trim()).toBe('原文')
  }
})

test('a failed node does not disable Pangu on the rest of the paragraph', () => {
  registerTextFormatter('partial', text => {
    if (text === '保留A') throw new Error('unsupported')
    return pangu.spaceText(text)
  })
  const vm = render('新版SDK **保留A** 支持iOS', 'partial').instance
  expect(vm.getText().trim()).toBe('新版 SDK 保留A 支持 iOS')
})

test('formats text inside emphasis, lists and tables after building heading anchors', () => {
  registerTextFormatter('upper', text => text.toUpperCase())
  const vm = render('## intro\n\n- **bold**\n\n| heading |\n| --- |\n| cell |', 'upper', { useAnchor: true }).instance
  const [h, ul, table] = vm.data.nodes
  expect(vm.getText([h]).trim()).toBe('INTRO')
  expect(h.attrs.id).toBe('intro')
  const strong = ul.children[0].children[0]
  expect(strong.name).toBe('strong')
  expect(strong.children[0].text).toBe('BOLD')
  expect(table.name).toBe('table')
  expect(vm.getText([table])).toContain('CELL')
})

test('formatting cannot change links, images, code, original anchor names or Markdown structure', () => {
  const fn = jest.fn(text => text + ' **added** <b>literal</b>')
  registerTextFormatter('literal', fn)
  const content = '## 复查CT\n\n[**维生素B12**](/pages/search/search?q=维生素B12) 与 `代码CT`\n\n```js\n复查CT\n```\n\n![图CT](/img.png)'
  const vm = render(content, 'literal', { useAnchor: true }).instance
  const [h, p, block, img] = vm.data.nodes
  expect(fn.mock.calls).toEqual([['复查CT'], ['与']])
  expect(h.attrs.id).toBe(vm._ids['复查ct'])
  expect(h.children).toMatchObject([{ type: 'text', text: '复查CT **added** <b>literal</b>' }])
  expect(p.children[0].attrs.href).toBe('/pages/search/search?q=' + encodeURIComponent('维生素B12'))
  expect(vm.getText([p.children[0]])).toBe('维生素B12')
  expect(p.children[1].text).toBe(' 与 **added** <b>literal</b> ')
  expect(p.children[2].children[0].text).toBe('代码CT')
  expect(vm.getText([block]).trim()).toBe('复查CT')
  expect(img.children[0].attrs).toMatchObject({ src: '/img.png', alt: '图CT' })
})

test('HTML mode preserves protected ancestors and whitespace between inline elements', () => {
  registerTextFormatter('trim', text => text.trim().toUpperCase())
  const vm = render('<p>aa <a href="abc"><b>bb</b></a> <code>cc</code></p><pre><span>dd</span></pre>', 'trim', { markdown: false }).instance
  expect(vm.getText().trim()).toBe('AA bb cc\ndd')
})
