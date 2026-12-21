const { parseSync } = require('@babel/core')
const { Lexer } = require('marked')
const rewritePattern = require('regexpu-core')

// Marked 把多个正则的 source 拼好后才用 u / gu 编译。若微信先将各片段
// 降为 UTF-16 代理对，拼回 u 正则时就匹配不到 Emoji。六条规则共用一个字符集。
const punctuation = String.raw`\p{P}\p{S}`
const unicodeOptions = { unicodePropertyEscapes: 'transform' }
const ranges = rewritePattern('[' + punctuation + ']', 'u', unicodeOptions).slice(1, -1)

function unicodeFragment (pattern) {
  if (pattern.includes(punctuation)) {
    const [before, after] = pattern.split(punctuation)
    return 'new RegExp(' + JSON.stringify(before) + '+mpPunctuation+' + JSON.stringify(after) + ',"u")'
  }
  return 'new RegExp(' + JSON.stringify(rewritePattern(pattern, 'u', unicodeOptions)) + ',"u")'
}

function markedCompat (source) {
  // 链接和行内代码各自的首个捕获组，合并后分别是第 1、3 组。
  // 按 npm 原版的完整规则计算编号，保留 Marked 自己的回看检测和回退分支。
  const blockSkip = Lexer.rules.inline.normal.blockSkip
  const groups = new Map()
  rewritePattern(blockSkip.source, blockSkip.flags, {
    onNamedGroup: (name, index) => groups.set(name, index)
  })

  const { tokens } = parseSync(source, { configFile: false, babelrc: false, parserOpts: { tokens: true } })
  let unicode = 0
  let named = 0
  for (const { type, value, start, end } of tokens.reverse()) {
    if (type.label !== 'regexp') continue
    const { pattern, flags } = value
    let replacement
    if (flags === 'u' && (pattern.includes(punctuation) || pattern.includes('\\p{Pi}\\p{Ps}'))) {
      replacement = unicodeFragment(pattern)
      unicode++
    } else if (pattern.includes('\\k<') && blockSkip.source.includes(pattern)) {
      // 传入字符串，避免单独编译时将跨片段的反向引用当作八进制转义。
      const fragment = pattern.replace(/\(\?<\w+>/g, '(').replace(/\\k<(\w+)>/g, (_, name) => {
        if (!groups.has(name)) throw Error('Unknown Marked capture group: ' + name)
        return '\\' + groups.get(name)
      })
      replacement = JSON.stringify(fragment)
      named++
    } else continue
    source = source.slice(0, start) + replacement + source.slice(end)
  }
  if (unicode !== 7 || named !== 2) throw Error('Marked regex fragments changed. Review tools/marked-compat.js')
  return 'var mpPunctuation=' + JSON.stringify(ranges) + ';\n' + source
}

module.exports = markedCompat
