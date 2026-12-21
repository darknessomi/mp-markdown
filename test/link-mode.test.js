const path = require('node:path')
const simulate = require('miniprogram-simulate')

wx.getWindowInfo = () => ({ windowWidth: 375 })
wx.getDeviceInfo = () => ({ system: 'iOS' })

const component = simulate.load(path.resolve(__dirname, '../dev/mp-weixin/components/mp-markdown/index'), 'mp-markdown')

async function links (props) {
  const comp = simulate.render(component, props)
  comp.instance.setContent('<a href="/pages/detail">详情</a><a href="https://example.org">网站</a><a href="#top">回到顶部</a>')
  await simulate.sleep(50)
  const root = comp.querySelector('#_root')
  comp.instance._add({ detail: root.instance })
  const events = []
  comp.addEventListener('linktap', e => events.push(e.detail))
  const anchor = jest.spyOn(comp.instance, 'navigateTo').mockResolvedValue()
  const tap = i => root.instance.linkTap({ currentTarget: { dataset: { i: String(i) } } })
  return { events, tap, anchor }
}

beforeEach(() => {
  jest.spyOn(wx, 'navigateTo').mockImplementation(({ fail }) => fail())
  jest.spyOn(wx, 'switchTab').mockImplementation(() => {})
  jest.spyOn(wx, 'setClipboardData').mockImplementation(() => {})
})
afterEach(() => jest.restoreAllMocks())

test('omitting link-mode keeps navigation, tab fallback, copying and anchors', async () => {
  const { events, tap, anchor } = await links({})
  tap(0)
  tap(1)
  tap(2)
  expect(events.map(e => e.href)).toEqual(['/pages/detail', 'https://example.org', '#top'])
  expect(wx.navigateTo).toHaveBeenCalledWith(expect.objectContaining({ url: '/pages/detail' }))
  expect(wx.switchTab).toHaveBeenCalledWith(expect.objectContaining({ url: '/pages/detail' }))
  expect(wx.setClipboardData).toHaveBeenCalledWith(expect.objectContaining({ data: 'https://example.org' }))
  expect(anchor).toHaveBeenCalledWith('top')
})

test('default mode respects copy-link without disabling navigation', async () => {
  const { events, tap } = await links({ linkMode: 'default', copyLink: false })
  tap(1)
  tap(0)
  expect(events).toHaveLength(2)
  expect(wx.setClipboardData).not.toHaveBeenCalled()
  expect(wx.navigateTo).toHaveBeenCalledTimes(1)
})

test('event mode only emits linktap with the original attributes and text', async () => {
  const { events, tap, anchor } = await links({ linkMode: 'event', copyLink: true, useAnchor: true })
  tap(0)
  tap(1)
  tap(2)
  expect(events).toMatchObject([
    { href: '/pages/detail', innerText: '详情' },
    { href: 'https://example.org', innerText: '网站' },
    { href: '#top', innerText: '回到顶部' }
  ])
  expect(wx.navigateTo).not.toHaveBeenCalled()
  expect(wx.switchTab).not.toHaveBeenCalled()
  expect(wx.setClipboardData).not.toHaveBeenCalled()
  expect(anchor).not.toHaveBeenCalled()
})
