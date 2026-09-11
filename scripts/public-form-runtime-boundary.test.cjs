const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')

const root = path.resolve(__dirname, '..')
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8')

test('public form load failures are contained and rendered by the write page', () => {
  const form = read('src/formgen/src/components/BizProjectForm/index.vue')
  const write = read('src/views/form/write/index.vue')
  assert.match(form, /\.catch\(\(error\) =>/)
  assert.match(form, /\$emit\('load-error', error\)/)
  assert.match(write, /@load-error="handleFormLoadError"/)
  assert.match(write, /async queryProjectSettingStatus\(\)/)
})

test('dynamic options await their source and retain safe static fallbacks', () => {
  const options = read('src/formgen/src/components/FormItem/mixins/OptionTypeMixin.js')
  assert.match(options, /await execRemoteAPI\.get/)
  assert.match(options, /Array\.isArray\(config\.options\)/)
  assert.match(options, /catch \(_\)/)
  assert.doesNotMatch(options, /execRemoteAPI\.get\([^\n]+\)\.then/)
})

test('public selectors and verification normalize null data and contain rejected requests', () => {
  const department = read('src/formgen/src/components/FormItem/DeptSelect/index.vue')
  const user = read('src/formgen/src/components/FormItem/UserSelect/index.vue')
  const phone = read('src/formgen/src/components/FormItem/PhoneVerification/mixin.js')
  for (const source of [department, user]) {
    assert.match(source, /Array\.isArray\(this\.value\)/)
    assert.match(source, /async loadTree\(\)/)
    assert.match(source, /catch \(_\)/)
  }
  assert.match(phone, /beforeDestroy\(\)/)
  assert.match(phone, /clearCountdown\(\)/)
  assert.match(phone, /\.catch\(\(error\)/)
})

test('optional WeChat integration and cancelled subform confirms do not leak rejections', () => {
  const wx = read('src/views/form/write/WxFormMixin.js')
  assert.match(wx, /redirectToWxAuthorization/)
  assert.match(wx, /Cookies\.remove\('wxUserInfo'\)/)
  for (const file of [
    'src/formgen/src/components/FormItem/SubForm/index.vue',
    'src/formgen/src/components/FormItem/SubForm/mobile.vue'
  ]) {
    assert.match(read(file), /\.catch\(\(\) => \{\}\)/)
  }
})
