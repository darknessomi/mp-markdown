module.exports = {
  template: '<my-card wx:if="{{n.name==\'card\'}}" class="{{n.attrs.class}}" style="{{n.attrs.style}}" mode="{{opts[5]}}" src="{{n.attrs.src}}" title="{{n.attrs.title}}" desc="{{n.attrs.desc}}" url="{{n.attrs.url}}" color="{{n.attrs.color}}" bgcolor="{{n.attrs.bgcolor}}" border="{{n.attrs.border}}" name="{{n.attrs.name}}" data-i="{{i}}" data-source="card" />',
  usingComponents: {
    'my-card': '../card/card'
  },
  handler (file, content) {
    if (file !== 'parser.js') return content
    return content.replace("trustTags: makeMap('", "trustTags: makeMap('card,")
      .replace("voidTags: makeMap('", "voidTags: makeMap('card,")
  }
}
