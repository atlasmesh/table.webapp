<template>
  <div class="t-gen-form">
    <el-row :gutter="formConfCopy.gutter">
      <el-form
        :ref="formConfCopy.formRef"
        :disabled="formConf.disabled"
        :label-position="formConfCopy.labelPosition"
        :label-width="formConfCopy.labelWidth + 'px'"
        :model="formModel"
        :rules="formRules"
        :size="formConfCopy.size"
      >
        <generate-form-item
          v-for="(item, index) in formConfCopy.fields"
          :key="`${item.key}_${index}`"
          :cid="item.vModel"
          :index="index"
          :item="item"
          :models.sync="formModel"
          :rules="formRules"
          :seq-no="getSeqNo(index, item)"
          v-show="isFieldShow(item)"
          @next="nextPage"
          @prev="prevPage"
          @input-change="onInputChange"
          @ocr-success="handleOcrSuccess"
        />

        <el-col v-if="formConfCopy.formBtns">
          <el-form-item class="submit-btn-form-item" size="large" style="margin-top: 30px">
            <el-button
              class="submit-btn"
              v-if="showSubmitBtn"
              type="primary"
              :loading="btnLoading || submissionActivity.active > 0"
              @click="submitForm"
            >
              {{ formConfCopy.theme && formConfCopy.theme.submitBtnText ? formConfCopy.theme.submitBtnText : '提交' }}
            </el-button>
            <el-button v-if="formConfCopy.resetBtn" @click="resetForm"> 重置 </el-button>
          </el-form-item>
        </el-col>
      </el-form>
    </el-row>
  </div>
</template>

<script>
import { handleChangeLabel } from './FormItemLabel'
import { submissionActivity } from '@/utils/submission-activity'
import _ from 'lodash'
import '../FormItem/autoRegister.js'
import { execRemoteAPI } from '../../api/execRemoteAPI'
import GenerateFormItem from './GenerateFormItem'
import { throttle } from 'throttle-debounce'
import FormValidateRule from './FormValidateRule'
import { saveFormData } from '../../utils/db'
import FormLogicMixin from './FormLogicMixin'

let seqNo = 0

export default {
  name: 'GenerateForm',
  components: {
    GenerateFormItem
  },
  provide() {
    return {
      formRuntimeContext: {
        getFormKey: () => {
          const current = this.formConfCopy || this.formConf || {}
          return current.formKey || (this.formConf || {}).formKey || ''
        }
      }
    }
  },
  mixins: [FormValidateRule, FormLogicMixin],
  props: {
    formConf: {
      type: Object,
      required: true
    },
    pageFormModel: {
      type: Object,
      required: false
    },
    // 全部字段
    allFields: {
      type: Array,
      required: false
    },
    // 隐藏字段id
    hiddenFormItemIds: {
      type: Array,
      required: false
    },
    // 用于判断是否是子表单
    isSubForm: {
      type: Boolean,
      required: false,
      default: false
    }
  },
  data() {
    return {
      submissionActivity,
      // 维护全部字段名和字段的index 避免查找
      fieldIdIndex: {},
      formConfCopy: _.cloneDeep(this.formConf),
      formModel: _.cloneDeep(this.pageFormModel),
      formRules: {},
      btnLoading: false
    }
  },
  watch: {
    allFields: {
      handler: function (val, oldVal) {
        if (!val) {
          return
        }
        // 记录下标和组件id
        for (let i = 0; i < val.length; i++) {
          this.$set(this.fieldIdIndex, val[i].vModel, i)
        }
      },
      deep: true,
      immediate: true
    }
  },
  computed: {
    showSubmitBtn() {
      if (!this.formConfCopy.theme) {
        return true
      }
      if (this.formConfCopy.theme && false == this.formConfCopy.theme.showSubmitBtn) {
        return false
      }
      return true
    },
    // 隐藏的字段
    hideFields() {
      return this.hiddenFormItemIds
    }
  },
  created() {
    // 初始化动态数据 比如SELECT等远程数据
    this.initDynamicOptions(this.formConfCopy.fields)
    // 初始化默认值
    this.initFormData(this.formConfCopy.fields, this.formModel)
    // 构建表单校验规则
    this.buildRules(this.formConfCopy.fields, this.formRules)
    // 特殊处理分页
    seqNo = this.formConfCopy.startSeqNo || 0
  },
  mounted() {},
  methods: {
    getKey() {
      return new Date()
    },
    // 从路由获取值 初始化表单
    getRouteValue(key) {
      const route = this.$route
      if (route && route.query && route.query[key]) {
        return route.query[key]
      }
      return null
    },
    // 初始化表单动态选项
    async initDynamicOptions(componentList) {
      for (const cur of componentList) {
        const config = cur.config
        // 数据为从接口获取
        if (config.optionsType && config.optionsType === 1) {
          execRemoteAPI.get(config.dynamicOptions.url).then((res) => {
            const options = _.get(res.data, config.dynamicOptions.dataPath)
            if (options && _.isArray(options)) {
              const dyOptions = options.map((op) => {
                let other = {}
                if (config.dynamicOptions.childrenField) {
                  other.children = _.get(op, config.dynamicOptions.childrenField)
                }
                return {
                  value: _.get(op, config.dynamicOptions.valueField),
                  label: _.get(op, config.dynamicOptions.labelField),
                  ...other
                }
              })
              config.options = dyOptions
            }
          })
        }
        // 从字典获取
        if (config.optionsType && config.optionsType === 2) {
          let dictRes = await execRemoteAPI.get(`/system/dict/data/type/${config.dictOptionType}`)
          config.options = dictRes.data.data.map((op) => ({
            value: op.dictValue,
            label: op.dictLabel
          }))
        }
      }
    },
    // 初始化表单默认值
    initFormData(componentList, formData) {
      // 设置默认值
      componentList.forEach((cur, index) => {
        const config = cur.config
        // 如果存在分页带回的数据 则不再设置默认 0是checkbx radio等的其他输入框
        if (cur.vModel && !formData[cur.vModel] && 0 != formData[cur.vModel]) {
          let defaultValue = this.getRouteValue(cur.vModel) || config.defaultValue
          formData[cur.vModel] = defaultValue
          handleChangeLabel(formData, cur, defaultValue)
        }
        // 逻辑处理
        this.handleLogicChange(config.defaultValue, cur.vModel, {})
        if (config.children) this.initFormData(config.children, formData)
      })
      if (!this.isSubForm) {
        this.handleHiddenFieldDefaultValue(formData)
      }
    },
    handleHiddenFieldDefaultValue(formData) {
      // 隐藏字段默认值
      let queryParams = this.$route.query
      if (queryParams) {
        for (let key in queryParams) {
          if (/\d/.test(key)) {
            if (!formData[key]) {
              formData[key] = queryParams[key]
            }
          }
        }
      }
    },
    // 表单校验规则
    buildRules(componentList, rules) {
      componentList.forEach((cur) => {
        // 逻辑不显示必填问题不校验
        // 是逻辑显示字段 并且不是隐藏的
        if (this.isFieldShow(cur)) {
          this.buildRule(cur, rules)
        }
      })
    },
    handleLogicChange(value, field, item) {
      // 逻辑触发
      seqNo = this.formConfCopy.startSeqNo || 0
      this.logicShowHandle(value, field, item)
    },
    resetForm() {
      this.formConfCopy = _.cloneDeep(this.formConf)
      this.$refs[this.formConf.formRef].resetFields()
    },
    validateForm() {
      let that = this
      return new Promise(function (resolve, reject) {
        that.$refs[that.formConf.formRef].validate((valid) => {
          resolve(valid)
        })
      })
    },
    submitForm() {
      if (this.btnLoading || this.submissionActivity.active > 0) return
      this.btnLoading = true
      this.$refs[this.formConf.formRef].validate((valid) => {
        this.btnLoading = false
        if (!valid) {
          // 未选中自动高亮
          // if (document.getElementsByClassName('el-FormItem-item__error').length > 0) {
          //
          // }
          // console.log(valid);
          setTimeout(() => {
            const isError = document.getElementsByClassName('is-error')
            if (!isError.length) return
            const input = isError[0].querySelector('input')
            if (input) {
              input.focus()
            } else {
              // 滚动到元素
              document.getElementsByClassName('is-error')[0].scrollIntoView()
            }
          }, 100)
          return false
        }
        this.$emit('submit', { formModel: _.cloneDeep(this.formModel) })
        return true
      })
    },
    /**
     *  表单发生值变化
     * @param value 值
     * @param field 字段名
     * @param item  发生改变表单组件对象
     */
    onInputChange(value, field, item) {
      this.$emit('on-change', field, value, this.models)
      this.handleLogicChange(value, field, item)
      //临时存储数据到本地 下次进入可以选择回显
      this.tempSaveFormData()
    },
    /**
     * 分页下一页
     */
    nextPage(page) {
      this.switchPage('next', page)
    },

    /**
     * 分页上一页
     */
    prevPage(page) {
      this.$emit('prev', {
        page,
        startSeqNo: this.formConfCopy.startSeqNo,
        endSeqNo: seqNo,
        formModel: this.formModel
      })
    },
    /**
     * 切换页
     */
    switchPage(eventName, page) {
      this.$refs[this.formConf.formRef].validate((valid) => {
        if (!valid) {
          setTimeout(() => {
            const isError = document.getElementsByClassName('is-error')
            isError[0].querySelector('input').focus()
          }, 100)
          return false
        }
        this.$emit(eventName, {
          page,
          startSeqNo: this.formConfCopy.startSeqNo,
          endSeqNo: seqNo,
          formModel: this.formModel
        })
        return true
      })
    },
    // // 字段是否能显示
    isFieldShow(item) {
      return !this.hideFields || !this.hideFields.length || this.hideFields.indexOf(item.vModel) === -1
    },
    getSeqNo(index, item) {
      //是否开启显示标题
      if (!this.formConfCopy.theme || this.formConfCopy.theme.showNumber !== true) {
        return null
      }
      // 处于显示状态并且组件不是辅助显示类型
      if (this.isFieldShow(item) && !item.displayType) {
        seqNo++
      }
      return seqNo
    },
    /**
     * OCR识别完成之后 把数据填充到表单内
     * @param val
     */
    handleOcrSuccess(val) {
      Object.keys(val).forEach((key) => {
        this.$set(this.formModel, key, val[key])
        //更改组件key 让组件重新渲染 不然数据不会显示到表单
        let index = this.formConfCopy.fields.findIndex((item) => item.vModel === key)
        if (index === -1) return
        let item = this.formConfCopy.fields[index]
        item.key = new Date() + key
      })
    },
    /**
     * 临时存储到localstore
     */
    tempSaveFormData: throttle(430, true, function () {
      // 是否打开临时存储选项
      if (this.formConf.setting && this.formConf.setting.saveNotSubmitStatus) {
        saveFormData(this.formModel, this.formConf.formKey)
      }
    })
  }
}
</script>

<style lang="scss" scoped>
$themeColor: var(--form-theme-color);

.submit-btn-form-item {
  text-align: center;
}

.submit-btn:hover {
  box-shadow: 0 0px 5px 0 $themeColor;
  //transform: scale(1.1);
  transition: all 0.1s ease;
}
</style>
