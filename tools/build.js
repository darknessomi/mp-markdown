const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')
const CleanCSS = require('clean-css')
const assemble = require('./plugin')
const config = require('./config')

const dev = process.argv.includes('--dev')
const demo = 'dev/mp-weixin'
const output = dev ? demo + '/components/mp-markdown' : 'dist/mp-weixin'
const js = { target: 'es2018', charset: 'utf8', minify: !dev, legalComments: 'none' }

function compile (file, source) {
  if (file === 'markdown/index.js') {
    // Marked 只在构建时从 npm 读取，微信端直接加载自包含的 CommonJS 模块。
    return esbuild.buildSync({
      ...js,
      stdin: { contents: source, resolveDir: path.resolve('plugins/markdown'), sourcefile: file },
      bundle: true,
      format: 'cjs',
      write: false
    }).outputFiles[0].text
  }
  if (file.endsWith('.min.js')) return source.replace(/^\/\*![\s\S]*?\*\/\s*/, '')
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

const files = assemble(config)
for (const file of Object.keys(files)) files[file] = compile(file, files[file])
// 许可随组件目录分发，运行时代码不引用这个文件。
const notices = ['mp-markdown\n' + fs.readFileSync('LICENSE', 'utf8')]
for (const name of config.plugins) {
  const notice = 'plugins/' + name + '/LICENSE'
  if (fs.existsSync(notice)) notices.push(fs.readFileSync(notice, 'utf8'))
  if (name === 'markdown') {
    const marked = path.dirname(require.resolve('marked/package.json'))
    notices.push('marked ' + require('marked/package.json').version + '\n' + fs.readFileSync(path.join(marked, 'LICENSE'), 'utf8'))
  }
}
files.LICENSE = notices.join('\n')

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
