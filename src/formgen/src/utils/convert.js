import _ from 'lodash'
import { getComponentsObj } from '../components/GenerateForm/config'
import { removeHtmlTag } from './index'

/**
 * 表单json转换为后台需要的对象
 * @param item
 */
export function formItemConvertData(item, formKey) {
  const data = {
    type: item.typeId,
    formItemId: item.config.formId,
    label: item.config.label,
    // 转换字符串 防止报错
    defaultValue: _.isObject(item.config.defaultValue)
      ? JSON.stringify(item.config.defaultValue)
      : item.config.defaultValue,
    required: item.config.required,
    placeholder: removeHtmlTag(item.placeholder),
    regList: item.config.regList,
    showLabel: item.config.showLabel,
    span: item.config.span,
    displayType: item.config.displayType,
    hideType: item.config.hideType,
    scheme: item,
    formKey
  }
  return data
}

/**
 * 后台存储的数据转换为elementui表单需要的Json
 * @param data
 */
export function dbDataConvertForItemJson(data) {
  if (!_.isPlainObject(data)) {
    return null
  }

  const componentTemplate = getComponentsObj()[data.type]
  const jsonItem = normalizeFormItemScheme(data.scheme, componentTemplate)
  if (!jsonItem) {
    return null
  }

  const { required } = data
  let placeholder = data.placeholder
  if (required && !placeholder) {
    // 必填项目验证未填默认提示语
    placeholder = '此题为必填项目'
  } else if (placeholder === undefined) {
    placeholder = jsonItem.placeholder
  }
  assignDefined(jsonItem, {
    dId: data.id,
    sort: data.sort,
    displayType: data.displayType
  })
  jsonItem.typeId = data.type
  assignDefined(jsonItem.config, {
    span: data.span,
    formId: data.formItemId,
    label: data.label,
    required: data.required,
    regList: data.regList,
    showLabel: data.showLabel,
    defaultValue: data.defaultValue
  })
  if (isJSON(data.defaultValue)) {
    // 转成json对象 不然是String 组件会报错
    jsonItem.config.defaultValue = JSON.parse(data.defaultValue)
  } else if (data.defaultValue && isNumber(data.defaultValue)) {
    // 转换成数字 不然默认选中可能会失效
    jsonItem.config.defaultValue = _.toNumber(data.defaultValue)
  }
  //url加载全部那前端最新的 避免发生接口修改 数据库里的数据为旧的接口 导致请求失败
  if (componentTemplate) {
    jsonItem.action = componentTemplate.action
  }
  // 结束
  // 文件上传不同项目地址区分 动态修改上传地址
  if (jsonItem.action && _.endsWith(jsonItem.action, 'upload/')) {
    jsonItem.action += data.formKey
  }
  assignDefined(jsonItem, { regList: data.regList })
  jsonItem.placeholder = placeholder
  jsonItem.formItemId = data.formItemId
  jsonItem.vModel = data.formItemId
  // key 用来重新渲染组件
  jsonItem.key = data.formItemId + new Date().getTime() + data.id
  return jsonItem
}

/**
 * 将历史表单 scheme 标准化为当前组件可消费的结构。
 *
 * 旧数据可能是 JSON 字符串、缺少 config，或者只保存了部分字段。
 * 以当前组件模板作为默认值，再使用数据库内容覆盖，既兼容旧数据，
 * 也不会修改接口响应对象或全局组件模板。
 */
export function normalizeFormItemScheme(scheme, componentTemplate) {
  const storedScheme = parseScheme(scheme)
  const template = _.isPlainObject(componentTemplate) ? _.cloneDeep(componentTemplate) : null

  if (!storedScheme && !template) {
    return null
  }

  const jsonItem = {
    ...(template || {}),
    ...(storedScheme || {})
  }
  const templateConfig = template && _.isPlainObject(template.config) ? template.config : {}
  const storedConfig = storedScheme && _.isPlainObject(storedScheme.config) ? storedScheme.config : {}
  jsonItem.config = {
    ...templateConfig,
    ...storedConfig
  }
  return jsonItem
}

function parseScheme(scheme) {
  if (_.isPlainObject(scheme)) {
    return _.cloneDeep(scheme)
  }
  if (typeof scheme !== 'string' || !scheme.trim()) {
    return null
  }
  try {
    const parsed = JSON.parse(scheme)
    return _.isPlainObject(parsed) ? parsed : null
  } catch {
    return null
  }
}

function assignDefined(target, values) {
  Object.keys(values).forEach((key) => {
    if (values[key] !== undefined) {
      target[key] = values[key]
    }
  })
}

function isNumber(val) {
  const regPos = /^\d+(\.\d+)?$/ // 非负浮点数
  const regNeg = /^(-(([0-9]+\.[0-9]*[1-9][0-9]*)|([0-9]*[1-9][0-9]*\.[0-9]+)|([0-9]*[1-9][0-9]*)))$/ // 负浮点数
  if (regPos.test(val) || regNeg.test(val)) {
    return true
  }
  return false
}

function isJSON(str) {
  if (typeof str !== 'string' || !str.trim()) {
    return false
  }
  try {
    const obj = JSON.parse(str)
    if (typeof obj === 'object' && obj) {
      return true
    }
    return false
  } catch {
    return false
  }
}
