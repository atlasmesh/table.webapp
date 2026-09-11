const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const root = path.resolve(__dirname, '..')
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8')

test('form runtime provides the canonical form key to nested form items', () => {
  const generateForm = read('src/formgen/src/components/GenerateForm/GenerateForm.vue')
  const itemMixin = read('src/formgen/src/components/FormItem/mixin.js')

  assert.match(generateForm, /formRuntimeContext/)
  assert.match(generateForm, /getFormKey:/)
  assert.match(itemMixin, /resolveFormKey\(\)/)
  assert.match(itemMixin, /query\.key \|\| params\.key/)
})

test('public resource components send a complete context and contain request failures', () => {
  const files = [
    'src/formgen/src/components/FormItem/TVote/VoteMixin.js',
    'src/formgen/src/components/FormItem/TGoods/index.vue',
    'src/formgen/src/components/FormItem/TReserve/index.vue',
    'src/formgen/src/components/FormItem/TReserveTimeRange/index.vue'
  ]

  files.forEach((file) => {
    const source = read(file)
    assert.match(source, /this\.resolveFormKey\(\)/, file)
    assert.match(source, /this\.resolveFormItemId\(\)/, file)
    assert.doesNotMatch(source, /formKey:\s*this\.\$route\.params\.key/, file)
    assert.match(source, /\.catch\(/, file)
  })
})
