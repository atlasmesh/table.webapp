// 表单逻辑
import { evalExpression, getExpression } from '../../utils/expression'
import { isLabelTag } from '@/formgen/src/components/GenerateForm/FormItemLabel'
import _ from 'lodash'

// 逻辑触发规则保存 key为条件字段ID value为触发规则表达式 监听key的字段值发生变化时 进行逻辑判断 成立则吧对应的字段显示
let logicTriggerRules = {}

// 默认要满足条件才显示的字段
let hiddenFormItemIds = new Map()

/**
 * 解析表单逻辑
 * @param data
 */
export function parserFormLogic(data) {
  let logicItemList = data.formLogic ? data.formLogic.scheme : []
  logicItemList.forEach((item) => {
    logicShowTriggerHandle(item)
  })
  return { logicTriggerRules, hiddenFormItemIds }
}

/**
 * 获取满足条件的表单数据
 * logicTriggerRules 对象 {}
 * {
 *   "radio1677384789963": [
 *     {
 *         "triggerFormItemId": "goods_select1677384984064", // 触发显示的字段ID
 *         "logicExpression": "radio1677384789963 eq 1  " // 逻辑表达式
 *     },
 *     {
 *         "triggerFormItemId": "goods_select1677384986954",
 *         "logicExpression": "radio1677384789963 eq 2  "
 *     }
 * ]
 * }
 */
export function getFormLogicData(formData, logicTriggerRules) {
  //记录满足需要删除的字段 统一删除 避免逻辑设置1把它删除了 逻辑设置2又把它加回来
  let deleteList = []
  // 触发显示的字段ID
  let triggerFormItemIds = []
  Object.keys(logicTriggerRules).forEach((key) => {
    const rules = logicTriggerRules[key]
    if (rules && Array.isArray(rules)) {
      for (let rule of rules) {
        const flag = evalExpression(formData, rule.logicExpression)
        if (!flag) {
          deleteList.push(rule.triggerFormItemId)
        } else {
          triggerFormItemIds.push(rule.triggerFormItemId)
        }
      }
    }
  })
  // 找到deleteList中不在triggerFormItemIds中的字段
  const difference = _.difference(deleteList, triggerFormItemIds)
  // 删除满足条件的字段
  difference.forEach((id) => {
    delete formData[id]
    if (isLabelTag(id)) {
      delete formData[id + 'label']
    }
  })
  return formData
}

/**
 * 处理逻辑显示数据
 */
function logicShowTriggerHandle(logicItem) {
  if (!logicItem) {
    return
  }
  // 建立触发关系 该字段值发生变化时 哪些问题需要进行逻辑判断 确定是否显示
  logicItem.triggerList?.forEach((trigger) => {
    if (!trigger.type || trigger.type === 'show') {
      hiddenFormItemIds.set(trigger.formItemId, trigger)
    }
    logicItem.conditionList.forEach((item) => {
      if (Object.keys(item).length === 0) {
        return
      }
      let rules = logicTriggerRules[item.formItemId]
      if (!rules) {
        rules = []
      }
      let condition = logicItem.conditionList[1]
      rules.push({
        type: trigger.type, // 触发类型
        // 被触发显示的字段的ID
        triggerFormItemId: trigger.formItemId, //  显示逻辑表达式
        // 第二个条件
        logicExpression: getExpression(logicItem.conditionList, condition ? condition.relation : 'AND')
      })
      logicTriggerRules[item.formItemId] = rules
    })
  })
}
