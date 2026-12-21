/**
 * @fileoverview card 组件
 */
Component({
  properties: {
    mode: {
      type: Boolean,
      default: false
    },
    src: String,
    title: String,
    desc: String,
    url: String,
    color: String,
    bgcolor: String,
    border: String
  },
  data: {},
  methods: {
    onClick (e) {
      if (this.data.url && this.data.url.trim().length > 6 && !this.data.mode) {
        wx.navigateTo({ url: this.data.url })
      }
    }
  }
})
