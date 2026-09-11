const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const test = require('node:test')
const vm = require('node:vm')

const projectRoot = path.resolve(__dirname, '..')
const convertPath = path.join(projectRoot, 'src/formgen/src/utils/convert.js')

function loadConvertModule(componentTemplates) {
  let source = fs.readFileSync(convertPath, 'utf8')
  source = source
    .replace("import _ from 'lodash'", "const _ = require('lodash')")
    .replace(
      "import { getComponentsObj } from '../components/GenerateForm/config'",
      'const getComponentsObj = () => componentTemplates'
    )
    .replace("import { removeHtmlTag } from './index'", 'const removeHtmlTag = (value) => value')
    .replace(/export function /g, 'function ')
  source += '\nmodule.exports = { dbDataConvertForItemJson, normalizeFormItemScheme }\n'

  const module = { exports: {} }
  const context = vm.createContext({
    module,
    exports: module.exports,
    require,
    componentTemplates,
    Date
  })
  new vm.Script(source, { filename: convertPath }).runInContext(context)
  return module.exports
}

const inputTemplate = {
  typeId: 'INPUT',
  config: {
    tag: 't-input',
    span: 24,
    required: false,
    regList: []
  },
  placeholder: '请输入',
  style: { width: '100%' }
}

test('restores config from the current component template when an old scheme has no config', () => {
  const { dbDataConvertForItemJson } = loadConvertModule({ INPUT: inputTemplate })
  const result = dbDataConvertForItemJson({
    id: 7,
    type: 'INPUT',
    formItemId: 'field-7',
    label: '姓名',
    required: true,
    span: 12,
    scheme: { placeholder: '旧提示' }
  })

  assert.equal(result.config.tag, 't-input')
  assert.equal(result.config.span, 12)
  assert.equal(result.config.label, '姓名')
  assert.equal(result.placeholder, '此题为必填项目')
})

test('accepts a JSON string scheme and preserves stored values over template defaults', () => {
  const { dbDataConvertForItemJson } = loadConvertModule({ INPUT: inputTemplate })
  const result = dbDataConvertForItemJson({
    id: 8,
    type: 'INPUT',
    formItemId: 'field-8',
    span: 24,
    defaultValue: '42',
    scheme: JSON.stringify({ config: { required: true }, disabled: true })
  })

  assert.equal(result.disabled, true)
  assert.equal(result.config.tag, 't-input')
  assert.equal(result.config.defaultValue, 42)
})

test('does not mutate the stored scheme or the shared component template', () => {
  const scheme = { config: { span: 6 }, placeholder: '原始' }
  const schemeSnapshot = JSON.stringify(scheme)
  const templateSnapshot = JSON.stringify(inputTemplate)
  const { dbDataConvertForItemJson } = loadConvertModule({ INPUT: inputTemplate })

  dbDataConvertForItemJson({ type: 'INPUT', formItemId: 'field-9', span: 18, scheme })

  assert.equal(JSON.stringify(scheme), schemeSnapshot)
  assert.equal(JSON.stringify(inputTemplate), templateSnapshot)
})

test('keeps current component defaults when legacy database fields are absent', () => {
  const { dbDataConvertForItemJson } = loadConvertModule({ INPUT: inputTemplate })
  const result = dbDataConvertForItemJson({
    id: 10,
    type: 'INPUT',
    formItemId: 'field-10',
    scheme: {}
  })

  assert.equal(result.config.span, 24)
  assert.equal(result.config.required, false)
  assert.deepEqual(result.config.regList, [])
  assert.equal(result.placeholder, '请输入')
})

test('isolates unrecoverable records instead of throwing', () => {
  const { dbDataConvertForItemJson } = loadConvertModule({})

  assert.equal(dbDataConvertForItemJson(null), null)
  assert.equal(
    dbDataConvertForItemJson({ type: 'REMOVED_COMPONENT', scheme: '{broken json' }),
    null
  )
})
