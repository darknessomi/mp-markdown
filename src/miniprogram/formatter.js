const formatters = new Map()

function registerTextFormatter (name, format) {
  if (typeof name !== 'string' || !name || typeof format !== 'function') return
  formatters.set(name, text => {
    // 行内元素之间的空白属于排版边界，避免被业务函数 trim 掉。
    const body = text.trim()
    if (!body) return text
    try {
      const result = format(body)
      if (typeof result !== 'string') return text
      return body === text ? result : text.replace(body, () => result)
    } catch {
      return text
    }
  })
}

function getTextFormatter (name) {
  return formatters.get(name)
}

module.exports = { registerTextFormatter, getTextFormatter }
