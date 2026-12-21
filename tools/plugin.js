const fs = require('node:fs')
const path = require('node:path')

function readFiles (directory) {
  const files = {}
  for (const entry of fs.readdirSync(directory, { recursive: true })) {
    if (!/\.(js|json|wxss|wxml|css)$/.test(entry) || entry === 'build.js') continue
    files[entry.split(path.sep).join('/')] = fs.readFileSync(path.join(directory, entry), 'utf8')
  }
  return files
}

function customElement ({ name, attrs = [] }) {
  const props = attrs.map(attr => ` ${attr}="{{n.attrs['${attr}']}}"`).join('')
  return `<${name} wx:elif="{{n.name==='${name}'}}" class="{{n.attrs.class}}" style="{{n.attrs.style}}"${props} />`
}

// Markdown 先把输入转为 HTML，编辑器最后处理生成的节点。
function priority (name) {
  if (name === 'markdown') return -1
  if (name === 'editable') return 1
  return 0
}

module.exports = function assemble ({ plugins, externStyle, customElements }) {
  const files = readFiles('src/miniprogram')
  const coreFiles = Object.keys(files)
  const components = JSON.parse(files['node/node.json'])
  const imports = []
  const handlers = []
  const methods = []
  const templates = []
  const styles = []
  const selectors = Object.create(null)
  let count = 0

  // 自定义组件 WXSS 只允许 class 选择器，标签名映射到解析器添加的 class。
  styles.push(externStyle.replace(/[^,\s}]+(?=[^}]*{)/g, name => {
    if (!/^[a-zA-Z_]/.test(name)) return name
    if (!selectors[name]) selectors[name] = '_' + count++
    return '.' + selectors[name]
  }))

  for (const name of [...plugins].sort((a, b) => priority(a) - priority(b))) {
    const dir = 'plugins/' + name
    const build = fs.existsSync(dir + '/build.js') ? require('../' + dir + '/build.js') : {}
    const sources = readFiles(dir)
    const main = build.main || 'index.js'
    if (!sources[main]) throw Error('缺少插件入口 ' + dir + '/' + main)
    imports.push(`require('./${name}/${main}')`)
    if (build.handler) handlers.push(build.handler)
    if (build.template) templates.push(build.template.replace('wx:if', 'wx:elif'))
    if (build.style) styles.push(build.style)
    if (build.methods) methods.push(...Object.values(build.methods).map(method => method.toString()))
    Object.assign(components.usingComponents, build.usingComponents)
    const css = [build.import].flat()
    for (const [file, source] of Object.entries(sources)) {
      const content = build.handler ? build.handler(name + '/' + file, source) : source
      if (css.includes(file)) styles.unshift(content)
      else files[name + '/' + file] = content
    }
  }

  files['index.js'] = files['index.js'].replace('const plugins = []', `const plugins = [${imports.join(', ')}]`)
  files['parser.js'] = files['parser.js'].replace('const tagSelector = {}', 'const tagSelector = ' + JSON.stringify(selectors))
  if (customElements.length) {
    const tags = customElements.map(item => item.name).join(',')
    files['parser.js'] = files['parser.js'].replace("voidTags: makeMap('", `voidTags: makeMap('${tags},`)
    templates.push(...customElements.map(customElement))
  }
  files['node/node.wxml'] = files['node/node.wxml'].replace('<!-- insert -->', templates.join('\n'))
  files['node/node.wxss'] = styles.join('\n') + '\n' + files['node/node.wxss']
  files['node/node.json'] = JSON.stringify(components, null, 2)
  if (methods.length) {
    files['node/node.js'] = files['node/node.js'].replace('methods: {', () => 'methods: {\n' + methods.join(',\n') + ',')
  }
  for (const file of coreFiles) {
    for (const handler of handlers) files[file] = handler(file, files[file])
  }
  return files
}
