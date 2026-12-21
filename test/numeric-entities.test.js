global.wx = {
  canIUse: () => true,
  getWindowInfo: () => ({ windowWidth: 375 }),
  getDeviceInfo: () => ({ system: 'fixture' })
}

const Parser = require('../src/miniprogram/parser')

describe('numeric entities', () => {
  function parse (html) {
    return new Parser({ data: {} }).parse(html)
  }
  test.each([
    ['decimal emoji', '&#128512;', '😀'],
    ['hexadecimal emoji', '&#x1F600;', '😀'],
    ['supplementary Chinese', '&#131072;', '𠀀'],
    ['first supplementary point', '&#65536;', String.fromCodePoint(0x10000)],
    ['last Unicode point', '&#1114111;', String.fromCodePoint(0x10ffff)],
    ['BMP Chinese', '&#20013;', '中'],
    ['BMP hex', '&#x4E2D;', '中'],
    ['plain emoji', '😀', '😀']
  ])('%s survives text parsing', (_, input, expected) => {
    expect(parse('<p>before ' + input + ' after</p>')[0].children[0].text).toBe('before ' + expected + ' after')
  })
  test('decodes an entity in a link attribute', () => {
    expect(parse('<a href="https://example.com/&#x1F600;">fixture</a>')[0].attrs.href).toBe('https://example.com/😀')
  })
})
