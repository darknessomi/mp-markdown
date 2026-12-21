// 仅列出的插件会进入微信组件包。修改后运行 npm run build。
module.exports = {
  plugins: [
    'markdown' // Markdown 渲染
    // 可选插件见 plugins/README.md
  ],

  // 组件样式，支持标签名和 class 选择器
  externStyle: '',

  // 额外的自闭合标签，例如 { name: 'ad', attrs: ['unit-id'] }
  customElements: []
}
