const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
const CleanCSS = require('clean-css')

const dev = process.argv.includes('--dev')
const src = 'src/miniprogram'
const demo = 'dev/mp-weixin'
const output = dev ? demo + '/components/mp-markdown' : 'dist/mp-weixin'
const js = { target: 'es2018', charset: 'utf8', minify: !dev, legalComments: 'none' }

function compile (file) {
  const input = path.join(src, file)
  if (file === 'markdown/index.js') {
    // Marked 只在构建时从 npm 读取，微信端直接加载自包含的 CommonJS 模块。
    return esbuild.buildSync({
      ...js,
      entryPoints: [input],
      bundle: true,
      format: 'cjs',
      write: false
    }).outputFiles[0].text
  }
  const source = fs.readFileSync(input, 'utf8')
  if (dev) return source
  switch (path.extname(file)) {
    case '.js':
      return esbuild.transformSync(source, { ...js, sourcefile: file }).code
    case '.json':
      return JSON.stringify(JSON.parse(source))
    case '.wxss': {
      const result = new CleanCSS({ rebase: false }).minify(source)
      if (result.errors.length) throw Error(result.errors.join('\n'))
      return result.styles
    }
    case '.wxml':
      return source.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').trim()
    default:
      return source
  }
}

const files = {}
for (const entry of fs.readdirSync(src, { recursive: true })) {
  if (!/\.(js|json|wxss|wxml)$/.test(entry)) continue
  const file = entry.split(path.sep).join('/')
  files[file] = compile(file)
}
// 许可随组件目录分发，运行时代码不引用这个文件。
const marked = path.dirname(require.resolve('marked/package.json'))
files.LICENSE = [
  'mp-markdown\n' + fs.readFileSync('LICENSE', 'utf8'),
  fs.readFileSync(path.join(src, 'markdown/LICENSE'), 'utf8'),
  'marked ' + require('marked/package.json').version + '\n' + fs.readFileSync(path.join(marked, 'LICENSE'), 'utf8')
].join('\n')

if (dev) {
  fs.cpSync('tools/demo/miniprogram', demo, {
    recursive: true,
    // 开发者工具里选定的本地 AppID 不随重新构建丢失。
    filter: (src, dest) => path.basename(src) !== 'project.config.json' || !fs.existsSync(dest)
  })
  fs.copyFileSync('test/content.js', demo + '/content.js')
}
fs.rmSync(output, { force: true, recursive: true })
let bytes = 0
for (const [file, content] of Object.entries(files)) {
  const target = path.join(output, file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, content)
  bytes += Buffer.byteLength(content)
}
console.log(`${output}  ${(bytes / 1024).toFixed(1)} KiB`)
