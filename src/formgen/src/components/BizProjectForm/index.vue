<template>
  <GenerateForm
    v-if="startParser"
    ref="GenerateForm"
    :form-conf="formConf"
    :question-mode="false"
    @submit="submitForm"
  />
</template>

<script>
import _ from 'lodash'
import GenerateForm from '../GenerateForm/index'
import { dbDataConvertForItemJson } from '../../utils/convert'
import { request } from '../../api/request'
import ThemeMixin from './ThemeMixin'
import { htmlDecodeByRegExp, removeHtmlTag } from '../../utils'
import { getFormLogicData, parserFormLogic } from './FormLogic'
import { setThemeColorVars } from '@/formgen/src/utils/theme'

export default {
  name: 'BizProjectForm',
  components: {
    GenerateForm
  },
  mixins: [ThemeMixin],
  props: {
    formConfig: {
      formKey: '',
      showBtns: true,
      // 项目种类  1 普通  2模板-->
      formKind: 1
    }
  },
  data() {
    return {
      startParser: false,
      loadError: '',
      parserKey: +new Date(),
      // 整个表单配置项
      formConf: {
        fields: [],
        // 表单逻辑规则
        logicShowRules: {},
        formKey: '',
        // 表单类型  1 普通  2模板
        formKind: 1,
        formRef: 'elForm',
        formModel: 'formData',
        size: 'small',
        labelPosition: 'top',
        labelWidth: 100,
        formRules: 'rules',
        gutter: 15,
        disabled: false,
        span: 24,
        formBtns: true,
        resetBtn: false,
        submitBtnText: '提交',
        submitBtnColor: '#409EFF',
        showNumber: false,
        unFocusedComponentBorder: true,
        // 每页数据
        perPageFields: {},
        // 设置内容
        setting: {}
      }
    }
  },
  computed: {},
  watch: {},
  created() {
    // 父子组件props获取项目key
    if (this.formConfig && this.formConfig.formKey) {
      this.formConf.formKey = this.formConfig.formKey
      if (this.formConfig.formKind) {
        this.formConf.formKind = this.formConfig.formKind
      }
      // iframe 从路由中尝试获取
    } else if (this.$route.query.key) {
      this.formConf.formKey = this.$route.query.key
      if (this.$route.query.kind) {
        this.formConf.formKind = this.$route.query.kind
      }
      this.formConf.formBtns = true
    }
    this.formConf.setting = this.formConfig.setting
    this.formConf.size = window.innerWidth < 480 ? 'medium' : 'small'
  },
  async mounted() {
    // 是模板还是用户自定义表单
    let url = `/user/form/details/${this.formConf.formKey}`
    if (this.formConf.formKind === 2) {
      url = `/form/template/details/${this.formConf.formKey}`
    }
    // 请求表单详细数据
    request
      .get(url)
      .then((res) => {
        if (!res || !res.data) throw new Error('表单不存在或无权访问')
        this.loadError = ''
        // 处理逻辑表单
        let { logicTriggerRules, hiddenFormItemIds } = parserFormLogic(res.data)
        // 主题数据
        if (res.data.userFormTheme) {
          this.formConf.theme = res.data.userFormTheme
          const { submitBtnText, showNumber, themeColor } = res.data.userFormTheme
          if (submitBtnText) this.formConf.theme.submitBtnText = submitBtnText
          if (showNumber) this.formConf.theme.showNumber = showNumber
          // 主题颜色
          if (themeColor) {
            setThemeColorVars(themeColor)
          }
        }
        // 处理表单问题项
        const fields = (Array.isArray(res.data.formItems) ? res.data.formItems : [])
          .map((item) => dbDataConvertForItemJson(item))
          .filter(Boolean)
        // 是否有分页 处理分页数据
        this.pageShowHandle(fields)
        if (_.keys(this.formConf.perPageFields).length !== 0) {
          this.formConf.fields = _.get(this.formConf.perPageFields, 1)
          this.formConf.formBtns = false
        } else {
          this.formConf.fields = fields
        }
        if (res.data.form) {
          this.formConf.title = res.data.form.name
          document.title = htmlDecodeByRegExp(removeHtmlTag(res.data.form.name))
          this.formConf.description = res.data.form.description
          this.formConf.formType = res.data.form.type
          this.formConf.formKey = res.data.form.formKey
        }
        this.formConf.logicShowRules = logicTriggerRules
        this.formConf.hiddenFormItemIds = [...hiddenFormItemIds.keys()] || []
        this.startParser = true
        // 加载完成后触发 给上级页面完成一些操作
        this.$emit('completed')
      })
      .catch((error) => {
        this.startParser = false
        this.loadError = (error && error.message) || '表单加载失败，请刷新后重试'
        this.$emit('load-error', error)
      })
  },
  methods: {
    // 分页显示数据处理
    pageShowHandle(allFields) {
      // 判断是否存在分页
      const index = allFields.findIndex((item) => item.typeId === 'PAGINATION')
      if (index < 0) {
        return
      }
      let curr = 1
      // 每页字段
      const perPageFields = {}
      // 临时存储分页控制数据
      const pageFields = {}
      // 遍历所有字段 把不同页的组件归类到对象的同一个key下
      allFields.forEach((item) => {
        let fields = _.get(perPageFields, curr)
        if (item.typeId === 'PAGINATION') {
          _.set(pageFields, curr, item)
          // 判断当前页是否有组件 如果没有组件则认为是一个无效的分页组件，页数则不+1
          if (fields) {
            item.currPageNum = curr++
          }
        } else {
          if (!fields || fields === undefined) {
            fields = []
          }
          fields.push(item)
          _.set(perPageFields, curr, fields)
        }
      })
      const len = _.keys(perPageFields).length
      // 计算总页数 为每个分页控件绑定数据 并把分页控件添加到每页的控件数据末尾，
      // 并且为最后一页默认生成一个分页控件 否则不拖动将无法返回第一页
      _.keys(perPageFields).forEach((key) => {
        const pageItem = _.get(pageFields, key)
        if (pageItem) {
          const fields = _.get(perPageFields, key)
          pageItem.totalPageNum = len
          fields.push(pageItem)
          _.set(perPageFields, key, fields)
        }
        // 特殊处理最后一页 如果没有主动拖分页 则默认添加一个
        else {
          let defaultPageItem = _.cloneDeep(_.get(pageFields, 1))
          const fields = _.get(perPageFields, key)
          defaultPageItem.totalPageNum = len
          defaultPageItem.currPageNum = len
          fields.push(defaultPageItem)
          _.set(perPageFields, key, fields)
        }
      })
      this.formConf.perPageFields = perPageFields
    },
    // 获取逻辑成立的数据
    getLogicShowData(data) {
      return getFormLogicData(data, this.formConf.logicShowRules)
    },
    // 表单提交
    submitForm(data) {
      console.log('formmodel:', data)
      this.$emit('submit', {
        ...data,
        formKey: this.formConf.formKey
      })
    }
  }
}
</script>
<style lang="scss">
$themeColor: var(--form-theme-color);
@import '../../assets/styles/custom-theme-popper.scss';
</style>

<style lang="scss" scoped>
$themeColor: var(--form-theme-color);
@import '../../assets/styles/custom-theme.scss';
</style>
