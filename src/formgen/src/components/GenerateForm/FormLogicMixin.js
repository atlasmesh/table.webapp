import { evalExpression } from '@/formgen/src/utils/expression'
import _ from 'lodash'
import { isLabelTag } from '@/formgen/src/components/GenerateForm/FormItemLabel'

/**
 * 字段逻辑上下文 避免上一个逻辑显示的字段被下一个逻辑隐藏 上一个隐藏的被下一个显示 逻辑混乱
 * @type {{}}
 * {
 *   "组件id":{
 *      "show":[id列表],
 *      "hidden":[id列表]
 *   }
 * }
 */
const fieldLogicContext = {}

export default {
  data() {
    return {}
  },
  watch: {},
  created() {},
  methods: {
    /**
     * 据变更时 处理逻辑显示相关数据
     * @param value 变更后的值
     * @param field 字段的Id
     * @param item 字段的配置
     */
    logicShowHandle(value, field, item) {
      // 值被包装过 需要取出原始值
      const { logicShowRules } = this.formConfCopy
      if (!logicShowRules) {
        return
      }
      const rules = _.get(logicShowRules, field)
      if (rules && Array.isArray(rules)) {
        for (const r of rules) {
          // 初始化上下文
          if (!fieldLogicContext[field]) {
            fieldLogicContext[field] = { show: [], hidden: [] }
          }
          const flag = evalExpression(this.formModel, r.logicExpression)
          if (r.type === 'show') {
            this.logicShowTriggerHandle(value, field, r, flag)
          } else if (r.type === 'jump') {
            // 如果逻辑成立了 那么就不需要再往下判断了 仅限跳转和结束
            this.logicJumpHandle(value, field, r, flag)
            if (flag) {
              break
            }
          } else if (r.type === 'finish') {
            this.logicFinishHandle(value, field, r, flag)
            if (flag) {
              break
            }
          } else {
            this.logicShowTriggerHandle(value, field, r, flag)
          }
        }
      }
      // 清空上下文中隐藏的问题
      fieldLogicContext[field] = { show: [], hidden: [] }
    },
    /**
     * 逻辑跳转的操作
     * @param field 字段的Id
     * @param r 规则
     * @param flag 是否显示
     */
    logicJumpHandle(val, field, r, flag) {
      // 找到当前问题的下标 以及需要跳转的问题的下标
      let currentFieldIndex = this.fieldIdIndex[field]
      // 目标字段的下标
      let targetFieldIndex = this.fieldIdIndex[r.triggerFormItemId]
      // 把中间的问题全部找出来记录下来
      let middleFields = []
      if (currentFieldIndex < targetFieldIndex) {
        middleFields = this.allFields.slice(currentFieldIndex + 1, targetFieldIndex)
      }
      if (flag) {
        // 目标那个问题没被隐藏吧 如果目标问题也被隐藏了 那么要把他移除隐藏
        if (this.hiddenFormItemIds.includes(r.triggerFormItemId)) {
          _.remove(this.hiddenFormItemIds, (n) => n === r.triggerFormItemId)
        }
        // 是否有 分页 不能把分页也隐藏了
        _.remove(middleFields, (n) => n.vModel && n.vModel.indexOf('pagination') > -1)
        this.hiddenField(field, middleFields, r)
      } else {
        // 恢复隐藏的问题
        this.recoverHiddenField(field, middleFields, r)
      }
    },
    /**
     * 直接结束的操作
     * @param field 字段的Id
     * @param r 规则
     * @param flag 是否显示
     */
    logicFinishHandle(val, field, r, flag) {
      // 找到当前问题的下标 以及需要跳转的问题的下标
      let currentFieldIndex = this.fieldIdIndex[field]
      // 把中间的问题全部找出来记录下来
      let middleFields = this.allFields.slice(currentFieldIndex + 1, this.allFields.length)
      if (flag) {
        this.hiddenField(field, middleFields, r)
        this.formConfCopy.formBtns = true
      } else {
        this.recoverHiddenField(field, middleFields, r)
      }
    },
    /**
     * 把字段隐藏
     */
    hiddenField(field, middleFields, r) {
      let idList = middleFields.map((f) => f.vModel)
      this.hiddenFormItemIds.push(...idList)
      // 移除中间的组件校验等
      idList.forEach((v) => {
        let triggerFormItem = this.allFields[this.fieldIdIndex[v]]
        if (triggerFormItem) {
          this.removeRule(triggerFormItem)
        }
        this.$set(this.formModel, v, triggerFormItem.config.defaultValue)
      })
    },
    /**
     * 恢复隐藏的问题
     * @param field 字段的Id
     * @param middleFields 待处理字段
     * @param r 规则
     */
    recoverHiddenField(field, middleFields, r) {
      // 需要操作的字段id
      const tempIdList = middleFields.map((f) => f.vModel)
      // 找出不在隐藏上下文的字段
      const idList = tempIdList.filter(
        (v) => !fieldLogicContext[field]['hidden'] || !fieldLogicContext[field]['hidden'].includes(v)
      )
      // 移除隐藏列表
      _.remove(this.hiddenFormItemIds, (n) => idList.includes(n))
      // 把移除的组件重新加入到表单中 并且重新渲染
      idList.forEach((v) => {
        // 拿到组件
        let triggerFormItem = this.allFields[this.fieldIdIndex[v]]
        // 重新渲染组件 不然必填红点不显示
        if (triggerFormItem) {
          this.buildRule(triggerFormItem, this.formRules)
          // 设置默认值 如果有值的话使用值 没有的话默认值填充
          this.$set(this.formModel, v, this.formModel[v] || triggerFormItem.config.defaultValue)
          let index = this.formConfCopy.fields.findIndex((item) => item.vModel === v)
          if (index > -1) {
            this.formConfCopy.fields[index].key = new Date().getTime()
          }
        }
      })
    },

    /**
     * 逻辑显示的操作
     * @param field 字段的Id
     * @param r 规则
     * @param flag 是否显示
     */
    logicShowTriggerHandle(value, field, r, flag) {
      if (flag) {
        // 显示加上值必填等校验
        let triggerFormItem = this.allFields[this.fieldIdIndex[r.triggerFormItemId]]
        // 从隐藏列表中移除
        let index = this.hiddenFormItemIds.indexOf(r.triggerFormItemId)
        if (index > -1) {
          this.hiddenFormItemIds.splice(index, 1)
          // 重新渲染组件 不然必填红点不显示 不在index里面判断 分页的某些情况下不在隐藏列表
          if (triggerFormItem) {
            // 设置默认值 如果有值的话使用值 没有的话默认值填充
            this.$set(
              this.formModel,
              r.triggerFormItemId,
              this.formModel[r.triggerFormItemId] || triggerFormItem.config.defaultValue
            )
            this.buildRule(triggerFormItem, this.formRules)
            let index = this.formConfCopy.fields.findIndex((item) => item.vModel === r.triggerFormItemId)
            if (index > -1) {
              this.formConfCopy.fields[index].key = new Date().getTime()
            }
          }
        }
        // 需要记录操作 避免从显示到现实的情况 显示到显示hiddenFormItemIds index 会=-1
        this.recordHandle(field, value, null, [r.triggerFormItemId])
      } else {
        let index = this.hiddenFormItemIds.indexOf(r.triggerFormItemId)
        // 存在隐藏列表并且没有没有在上个逻辑触发显示
        let isNoShow =
          !fieldLogicContext[field]['show'] || !fieldLogicContext[field]['show'].includes(r.triggerFormItemId)
        if (index !== undefined && index < 0 && isNoShow) {
          // 移除表单的必填校验
          let triggerFormItem = this.allFields[this.fieldIdIndex[r.triggerFormItemId]]
          if (triggerFormItem) {
            this.removeRule(triggerFormItem)
          }
          // 填充默认值
          this.$set(this.formModel, r.triggerFormItemId, triggerFormItem.config.defaultValue)
          if (isLabelTag(r.triggerFormItemId)) {
            this.$set(this.formModel, r.triggerFormItemId + 'label', null)
          }
          this.hiddenFormItemIds.push(r.triggerFormItemId)
        }
        // 记录
        this.recordHandle(field, value, [r.triggerFormItemId])
      }
    },
    /**
     * 逻辑隐藏的操作记录
     * @param field 字段的Id
     * @param value 字段的值
     * @param hiddenList 需要隐藏的字段列表
     * @param showIdList 需要显示的字段列表
     */
    recordHandle(field, value, hiddenList, showIdList) {
      let fieldLogic = fieldLogicContext[field]
      if (fieldLogic) {
        if (hiddenList) {
          fieldLogicContext[field]['hidden'] = [...fieldLogic['hidden'], ...hiddenList]
        }
        if (showIdList) {
          fieldLogicContext[field]['show'] = [...fieldLogic['show'], ...showIdList]
        }
      }
    },
    removeRule(cur) {
      delete this.formRules[cur.vModel]
    }
  }
}
