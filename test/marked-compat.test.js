/** @jest-environment node */
const fs = require('node:fs')
const vm = require('node:vm')
const { transformSync } = require('@babel/core')

const source = fs.readFileSync('dev/mp-weixin/components/mp-markdown/markdown.js', 'utf8')
// 只复现微信增强编译中影响 Marked 的正则转换。
const { code } = transformSync(source, {
  babelrc: false,
  configFile: false,
  plugins: [
    '@babel/plugin-transform-named-capturing-groups-regex',
    '@babel/plugin-transform-unicode-property-regex',
    '@babel/plugin-transform-unicode-regex'
  ]
})

function loadParser (bundle, globals = {}) {
  const context = { module: { exports: {} }, ...globals }
  vm.runInNewContext(bundle, context)
  return context.module.exports.parseMarkdown
}

function withoutLookbehind (pattern, flags) {
  if (String(pattern).includes('(?<=') || String(pattern).includes('(?<!')) throw new SyntaxError('Unsupported lookbehind')
  return new RegExp(pattern, flags)
}

const original = loadParser(source)
const compiled = loadParser(code)
const fallback = loadParser(code, { RegExp: withoutLookbehind })

test.each([
  ['**`b`**', '<strong><code>b</code></strong>'],
  ['🍀**🌿**🌱', '🍀<strong>🌿</strong>🌱'],
  ['[x](y) *`q`*', '<a href="y">x</a> <em><code>q</code></em>'],
  ['**`血压`**：请记录数值。', '<strong><code>血压</code></strong>：请记录数值。'],
  ['请核对 **`报告编号`** 是否一致。', '请核对 <strong><code>报告编号</code></strong> 是否一致。'],
  ['🌟**复查**🌟', '🌟<strong>复查</strong>🌟'],
  ['**[`x`](y) 和 ``a`b``**', '<strong><a href="y"><code>x</code></a> 和 <code>a`b</code></strong>']
])('Markdown emphasis survives regexp transforms and the lookbehind fallback: %s', (input, html) => {
  const expected = '<p>' + html + '</p>\n'
  expect(original(input)).toBe(expected)
  expect(compiled(input)).toBe(expected)
  expect(fallback(input)).toBe(expected)
})
