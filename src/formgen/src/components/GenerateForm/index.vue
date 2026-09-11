<template>
  <div :style="getBackgroundStyle" class="project-form-wrapper">
    <div v-show="!showConfirm" class="project-form">
      <div v-if="getFormTheme.logoImg" :style="{ textAlign: getFormTheme.logoPosition }">
        <img :src="getFormTheme.logoImg" class="logo-img" />
      </div>
      <el-image v-if="getFormTheme.headImgUrl" :src="getFormTheme.headImgUrl" style="width: 100%" />
      <div v-if="getFormTheme.showTitle" class="form-name-text" style="text-align: center" v-html="formConf.title" />
      <div v-show="getFormTheme.showDescribe" class="describe-html" v-html="formConf.description" />
      <parser
        v-if="startParser"
        :key="parserKey"
        ref="pageContent"
        class="p15"
        :form-conf="tempFormConf"
        :all-fields="allFields"
        :hidden-form-item-ids="hiddenFormItemIds"
        :page-form-model.sync="pageFormModel"
        @next="nextPage"
        @prev="prevPage"
        @submit="submitForm"
      />
      <p class="text-center foot-text" v-if="getFormTheme.showFootDescription">{{ getFormTheme.footDescription }}</p>
      <p class="text-center support-text" v-if="getFormTheme.showSupport">{{ getDevSupport }} - 提供技术支持</p>
    </div>
    <div v-show="showConfirm" class="confirm-warp">
      <el-result :subTitle="confirmTitle" icon="success">
        <template slot="icon">
          <img src="~@/assets/images/generateFormIcons/form.png" />
        </template>
        <template slot="extra">
          <el-button size="mini" @click="showConfirm = false">取消</el-button>
          <el-button size="mini" type="primary" @click="restoreData">确认</el-button>
        </template>
      </el-result>
    </div>
  </div>
</template>

<script>
import { deepClone } from '../../utils/index'
import Parser from './GenerateForm'
import _ from 'lodash'
import { saveFormSaveData } from '../../utils/db'
import DataMixin from './DataMixin'

window.onload = function () {
  document.addEventListener('touchstart', (event) => {
    if (event.touches.length > 1) {
      event.preventDefault()
    }
  })
  document.addEventListener('gesturestart', (event) => {
    event.preventDefault()
  })
}
export default {
  name: 'GenerateFormContainer',
  components: {
    Parser
  },
  mixins: [DataMixin],
  props: {
    formConf: {
      type: Object,
      default() {
        return {
          fields: [],
          logicShowRules: {}, // 逻辑规则
          formKey: '', // 项目唯一标识
          formRef: 'elForm', // 表单 ref名称
          size: 'small',
          labelPosition: 'top',
          labelWidth: 100,
          formRules: 'rules',
          gutter: 15,
          disabled: false,
          span: 24,
          formBtns: true, // 提交按钮是否显示
          resetBtn: false, // 重置按钮是否显示
          submitBtnColor: '#409EFF',
          unFocusedComponentBorder: true,
          perPageFields: {}, // 当存在分页功能 每页的数据
          // 主题相关
          theme: {
            headImgUrl: '',
            logoImg: '',
            backgroundColor: '',
            backgroundImg: '',
            logoPosition: '',
            showTitle: true,
            submitBtnText: '提交',
            showDescribe: true,
            showNumber: false // 显示问题行号
          }
        }
      }
    }
  },
  data() {
    return {
      // 默认主题
      defaultTheme: {
        headImgUrl: '',
        logoImg: '',
        backgroundColor: '',
        backgroundImg: '',
        logoPosition: '',
        showSubmitBtn: true,
        showTitle: true,
        showDescribe: true
      },
      startParser: false,
      // 临时表单存放表单数据
      pageFormModel: {},
      tempFormConf: {},
      // 全部字段 避免分页时fields 为当页字段
      allFields: [],
      // 不显示字段的列表
      hiddenFormItemIds: [],
      allFieldIndex: {},
      parserKey: +new Date()
    }
  },
  computed: {
    getFormTheme() {
      return this.formConf.theme ? this.formConf.theme : this.defaultTheme
    },
    getBackgroundStyle() {
      if (!this.formConf.theme) {
        return {}
      }
      let style = {
        background: this.formConf.theme.backgroundColor
      }
      if (this.formConf.theme.backgroundImg) {
        style['background'] = 'url(' + this.formConf.theme.backgroundImg + ')  no-repeat '
      }
      return style
    },
    getDevSupport() {
      let support = localStorage.getItem('FORM-SUPPORT')
      return support ? support : ''
    },
    getFormPageCount() {
      return _.keys(this.formConf.perPageFields).length
    }
  },
  beforeCreate() {
    // 插入 meta 标签
    const viewport = document.createElement('meta')
    viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'
    viewport.name = 'viewport'
    document.getElementsByTagName('head')[0].appendChild(viewport)
    document.querySelector('body').className = 'project-body'
  },
  created() {
    this.tempFormConf = deepClone(this.formConf)
    // 分页序号存放
    this.tempFormConf.pageSeqNoObj = {}
    this.allFields = this.formConf.fields
    // 分页取出每页数据合并
    if (_.keys(this.tempFormConf.perPageFields)) {
      let allFields = []
      _.values(this.tempFormConf.perPageFields).forEach((value, index) => {
        allFields = allFields.concat(value)
      })
      if (allFields && allFields.length) {
        this.allFields = allFields
      }
    }
    this.hiddenFormItemIds = this.tempFormConf.hiddenFormItemIds
    this.startParser = true
    // 恢复没提交的数据
    this.restoreNotSaveData()
    // 恢复上次提交的数据
    this.restoreLastSubmitData()
  },
  methods: {
    // 上一页
    prevPage(params) {
      if (params.page <= 1) {
        return
      }
      this.tempFormConf.pageSeqNoObj[params.page] = params
      this.tempFormConf.startSeqNo = this.tempFormConf.pageSeqNoObj[params.page - 1]?.startSeqNo
      this.switchPage(params.page - 1, params)
      // 如果页无有效显示内容 直接跳过
      if (!this.hasShowField()) {
        params.page = params.page - 1
        this.prevPage(params)
      }
    },
    nextPage(params) {
      if (params.page >= this.getFormPageCount) {
        return
      }
      this.tempFormConf.pageSeqNoObj[params.page] = params
      this.tempFormConf.startSeqNo = params.endSeqNo
      this.switchPage(params.page + 1, params)
      // 如果页无有效显示内容 直接跳过
      if (!this.hasShowField()) {
        params.page = params.page + 1
        this.nextPage(params)
        return
      }
      // 分页滚动到最顶部
      this.$nextTick(() => {
        const container = document.querySelector('.write-container')
        if (container) {
          container.scrollTop = 0
        }
      })
    },
    switchPage(page, params) {
      const { formModel } = params
      this.pageFormModel = formModel
      this.tempFormConf.formBtns = _.keys(this.formConf.perPageFields).length <= page
      this.tempFormConf.fields = _.get(this.formConf.perPageFields, page) || []
      this.tempFormConf.currentPage = page
      this.parserKey = +new Date()
    },
    // 是否有显示的字段
    hasShowField() {
      let hasShow = false
      // 过滤掉分页组件本身
      let fields = this.tempFormConf.fields.filter((item) => item.typeId !== 'PAGINATION')
      // 找到一个就证明有了
      for (let field of fields) {
        hasShow =
          !this.hiddenFormItemIds ||
          !this.hiddenFormItemIds.length ||
          this.hiddenFormItemIds.indexOf(field.vModel) === -1
        if (hasShow) {
          break
        }
      }
      return hasShow
    },
    submitForm(data) {
      const { formModel } = data
      try {
        if (this.formConf.setting && this.formConf.setting.saveSubmitStatus) {
          saveFormSaveData(formModel, this.formConf.formKey)
        }
      } catch (e) {
        console.log(e)
      }
      this.$emit('submit', data)
    }
  }
}
</script>

<style lang="scss">
@import '../../assets/styles/elementui-mobile.scss';

.project-form-wrapper {
  .el-image__inner {
    border-radius: 12px 12px 0px 0px;
  }
  width: 100%;
  min-height: 100vh;
  padding: 20px 10px;
  background: #d5d5d547;
  height: 100%;
  background-position: center 0 !important;
  background-size: cover !important;
  overflow: auto;
}

.project-form {
  margin: 0px auto;
  width: 800px;
  background-repeat: repeat;
  background-color: #ffffff;
  //box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border-radius: 12px;
}

.project-form .describe-html img {
  width: auto !important;
  max-width: 100%;
  height: auto !important;
  object-fit: contain;
  margin: 0px;
}

.project-body::-webkit-scrollbar {
  width: 0 !important;
  background: transparent;
}

.project-body {
  -ms-overflow-style: none;
  overflow: -moz-scrollbars-none;
}

.logo-img {
  max-height: 120px;
}

.submit-btn-form-item button {
  width: 30%;
}

.support-text {
  color: #545454;
  text-shadow: 0 1px 1px #e9e9e9;
  margin-top: 20px;
  padding-bottom: 30px;
}

.foot-text {
  color: #545454;
  text-shadow: 0 1px 1px #e9e9e9;
  margin-top: 10px;
  padding-bottom: 10px;
}

.confirm-warp {
  height: 90vh;
  display: flex;
  flex-wrap: nowrap;
  align-content: flex-start;
  justify-content: center;
  align-items: center;

  i {
    color: #bfbfbf;
    font-size: 80px;
  }
}

@media screen and (max-width: 750px) {
  .project-form {
    width: 100% !important;
  }
  .logo-img {
    max-height: 2.94rem;
  }
  .submit-btn-form-item {
    text-align: center;
  }
  .submit-btn-form-item button {
    width: 80%;
  }
  .project-form .describe-html img {
    width: auto !important;
    max-width: 95vw;
    height: auto !important;
  }
}
</style>
