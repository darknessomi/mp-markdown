// 所有字段均可省略。插件默认入口为同目录下的 index.js。
module.exports = {
  template: '', // 以 wx:if 判断是否使用该模板，节点变量为 n
  methods: {}, // 添加到 node 组件的方法
  style: '', // 添加到 node.wxss 的样式
  import: [], // 合并到 node.wxss 的 CSS 文件名
  usingComponents: {}, // 添加到 node.json 的组件声明
  handler (file, content) {
    // file 为组件包相对路径，例如 node/node.wxml 或 template/index.js
    return content
  }
}
