jest.mock('../plugins/parser', () => function () {}, { virtual: true })
const Editable = require('../plugins/editable')

describe('editable history', () => {
  let editor, plugin
  beforeEach(() => {
    jest.useFakeTimers()
    const data = { first: 'before A', second: 'before B', count: 0, nodes: [] }
    editor = { data, setData: patch => Object.assign(data, patch) }
    plugin = new Editable(editor)
  })
  afterEach(() => jest.useRealTimers())
  function move (action, times = 1) {
    for (let i = 0; i < times; i++) editor[action]()
    jest.runAllTimers()
  }
  test('restores edits to different paths after undo and redo', () => {
    editor._editVal('first', 'before A', 'after A', true)
    editor._editVal('second', 'before B', 'after B', true)
    move('undo', 2)
    expect([editor.data.first, editor.data.second]).toEqual(['before A', 'before B'])
    move('redo', 2)
    expect([editor.data.first, editor.data.second]).toEqual(['after A', 'after B'])
  })
  test('undo restores the latest value after the capacity is exceeded', () => {
    for (let i = 1; i <= 40; i++) editor._editVal('count', i - 1, i, true)
    move('undo')
    expect(editor.data.count).toBe(39)
    move('redo')
    expect(editor.data.count).toBe(40)
  })
  test('retains the most recent thirty operations', () => {
    for (let i = 1; i <= 40; i++) editor._editVal('count', i - 1, i, true)
    move('undo', 30)
    expect(editor.data.count).toBe(10)
    move('undo')
    expect(editor.data.count).toBe(10)
    move('redo', 30)
    expect(editor.data.count).toBe(40)
    expect(plugin.editHistory.length).toBeLessThanOrEqual(30)
  })
  test('new edits after undo discard the redo branch', () => {
    editor._editVal('first', 'before A', 'after A', true)
    editor._editVal('second', 'before B', 'after B', true)
    move('undo')
    editor._editVal('second', 'before B', 'new B', true)
    move('redo')
    expect(editor.data.second).toBe('new B')
    move('undo', 2)
    expect([editor.data.first, editor.data.second]).toEqual(['before A', 'before B'])
    move('redo', 2)
    expect([editor.data.first, editor.data.second]).toEqual(['after A', 'new B'])
  })
  test('empty history and redo at the end do nothing', () => {
    move('undo'); move('redo')
    expect(editor.data.first).toBe('before A')
    editor._editVal('first', 'before A', 'after A', true)
    move('redo')
    expect(editor.data.first).toBe('after A')
  })
  test('keeps consecutive input values before the view update is committed', () => {
    editor._editVal('first', 'before A', 'a')
    editor._editVal('first', 'before A', 'ab')
    editor.data.first = 'ab'
    move('undo')
    expect(editor.data.first).toBe('a')
    move('undo')
    expect(editor.data.first).toBe('before A')
    move('redo', 2)
    expect(editor.data.first).toBe('ab')
  })
  test('records edits whose view update was already applied', () => {
    editor.data.first = 'after A'
    editor._editVal('first', 'before A', 'after A')
    move('undo')
    expect(editor.data.first).toBe('before A')
    move('redo')
    expect(editor.data.first).toBe('after A')
  })
})
