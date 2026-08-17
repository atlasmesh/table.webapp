<template>
  <div class="form-edit-container">
    <div class="left-board">
      <el-scrollbar class="left-scrollbar">
        <div class="components-list">
          <div v-for="(item, listIndex) in leftComponents" :key="listIndex">
            <div class="components-title">
              {{ item.title }}
            </div>
            <draggable
              :clone="cloneComponent"
              :group="{ name: 'componentsGroup', pull: 'clone', put: false }"
              :list="item.list"
              :move="handleMove"
              :sort="false"
              class="components-draggable"
              draggable=".components-item"
              :force-fallback="true"
              :scroll="true"
              :scroll-sensitivity="160"
              @end="onEnd"
            >
              <div
                v-for="(element, index) in item.list"
                :key="index"
                class="components-item"
                @click="addComponent(element)"
              >
                <div class="components-body">
                  <form-svg-icon :name="element.config.tagIcon" />
                  {{ element.config.label }}
                </div>
              </div>
            </draggable>
          </div>
        </div>
      </el-scrollbar>
    </div>
    <div class="center-board">
      <el-row class="operation-btn-view" type="flex" align="middle">
        <el-col :span="12" class="text-base-color small-font-size">
          * 表单内容自动保存
          <i :class="showLoading ? 'el-icon-loading' : 'el-icon-check'"></i>
        </el-col>
        <el-col :span="4" class="import-topic-box">
          <el-button type="text" icon="el-icon-top" @click="handleOpenImportItem"> 导入题目</el-button>
          <el-button
            icon="el-icon-postcard"
            class="template-text"
            v-hasPermi="['form:template:save']"
            type="text"
            @click="saveProjectAsTemplateHandle"
          >
            保存为模板
          </el-button>
        </el-col>
      </el-row>
      <ImportFormItem ref="importItems" :form-key="formKey" @success="queryProjectItems" />
      <el-scrollbar ref="centerScrollbar" class="center-scrollbar">
        <el-row v-if="formConf" :gutter="formConf.gutter" class="center-board-row">
          <div v-if="formConf.type == 4" class="evaluation-total-score">
            <div class="total-score-title">总分</div>
            <div class="total-score">
              {{ totalScore }}
            </div>
          </div>
          <el-row class="center-name-box" align="middle" justify="center" type="flex">
            <el-col class="text-center" :span="21">
              <form-tinymce
                :inline="true"
                :value="formConf.title"
                @input="
                  (val) => {
                    this.formConf.title = val
                    this.saveProjectInfo()
                  }
                "
              />
            </el-col>
          </el-row>
          <el-row class="center-desc-box" align="middle" justify="center" type="flex">
            <el-col :span="21">
              <form-tinymce
                :inline="true"
                :value="formConf.description"
                @input="
                  (val) => {
                    this.formConf.description = val
                    this.saveProjectInfo()
                  }
                "
              />
            </el-col>
          </el-row>
          <el-divider />
          <el-form
            :label-position="formConf.labelPosition"
            :label-width="formConf.labelWidth + 'px'"
            :size="formConf.size"
          >
            <draggable
              :animation="180"
              :list="drawingList"
              :move="handleCenterMove"
              class="drawing-board"
              group="componentsGroup"
              handle=".mover"
              :force-fallback="true"
              :scroll="true"
              :scroll-sensitivity="160"
              @end="onItemEnd"
            >
              <form-item-layout
                v-for="(item, index) in drawingList"
                :key="item.renderKey"
                :active-id="activeId"
                :current-item="item"
                :drawing-list="drawingList"
                :form-conf="formConf"
                :index="index"
                @activeItem="activeFormItem"
                @change="updateProjectItemInfo"
                @changeLabel="changeLabel"
                @copyItem="drawingItemCopy"
                @deleteItem="drawingItemDelete"
              />
            </draggable>
            <div v-show="!drawingList.length" class="empty-info">
              <img
                src="data:image/png;base64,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"
              />
              <p>从左侧拖入或点选组件进行表单设计</p>
            </div>
          </el-form>
        </el-row>
      </el-scrollbar>
    </div>
    <template-create ref="templateCreate" :form-key="formKey" />
    <right-panel
      :active-data="activeData"
      :form-conf="formConf"
      :fields="drawingList"
      :show-field="!!drawingList.length"
      @tag-change="tagChange"
      @add-fields="handleAddFields"
      @data-change="handleActiveDataChange"
    />
  </div>
</template>

<script>
import draggable from 'vuedraggable'
import TemplateCreate from '@/views/project/template/create'
import FormItemLayout from './FormItemLayout'
import RightPanel from './RightPanel'
import FormTinymce from '../tinymce'
import FormSvgIcon from '../../components/SvgIcon/index'
import ImportFormItem from './ImportFormItem'
import { debounce } from 'throttle-debounce'
import { getAllComponents, getComponentsObj, getFormConfig } from '../GenerateForm/config'
import _ from 'lodash'
import '../../assets/icons'
import { deepClone, jsonSimpleClone } from '../../utils'
import { dbDataConvertForItemJson, formItemConvertData } from '../../utils/convert'
import {
  createProjectItem,
  deleteProjectItem,
  queryProject,
  queryProjectItemList,
  sortProjectItem,
  stopPublishFormRequest,
  updateProject,
  updateProjectItem
} from '../../api'

let oldActiveId
let tempActiveData

export default {
  name: 'FormEditor',
  components: {
    TemplateCreate,
    FormTinymce,
    FormItemLayout,
    draggable,
    RightPanel,
    FormSvgIcon,
    ImportFormItem
  },
  data() {
    return {
      showLoading: false,
      showPublishConfirm: false,
      formConf: null,
      tempFormConf: {},
      labelWidth: 100,
      drawingList: [],
      activeId: 0,
      activeData: null,
      formKey: null
    }
  },
  computed: {
    leftComponents() {
      this.showLoading = false
      return getAllComponents(this.tempFormConf.type)
    },
    totalScore() {
      let total = 0
      this.drawingList.forEach((item) => {
        if (item.examConfig && item.examConfig.score) {
          total += item.examConfig.score
        }
      })
      // 如果有小数 保留一位小数
      if (Number.isInteger(total)) {
        return total
      } else {
        return Math.fround(total).toFixed(2)
      }
    }
  },
  watch: {
    'activeData.config.label': function (val, oldVal) {
      if (this.activeData.placeholder === undefined || !this.activeData.config.tag || oldActiveId !== this.activeId) {
        return
      }
      // this.activeData.placeholder = this.activeData.placeholder.replace(removeHtmlTag(oldVal), '') + removeHtmlTag(val)
    },
    activeId: {
      handler(val) {
        oldActiveId = val
      },
      immediate: true
    }
  },
  mounted() {
    // 复制对象 避免修改改变原始对象
    this.formConf = JSON.parse(JSON.stringify(getFormConfig(this.$route.query.type)))
    // 项目key
    this.formKey = this.$route.query.key || this.$route.params.key || null
    if (!this.formKey) {
      this.$message.error('缺少表单 key，无法加载编辑器')
      return
    }
    this.formConf.formKey = this.formKey
    // 从服务端获取
    this.queryProjectItems()
    this.queryProject()
  },
  methods: {
    saveProjectAsTemplateHandle() {
      this.$refs['templateCreate'].handleOpen()
    },
    // 获取表单配置
    queryProject() {
      if (!this.formKey) {
        return
      }
      queryProject(this.formKey).then((res) => {
        const data = res && res.data ? res.data : null
        if (!data) {
          return
        }
        this.tempFormConf = data
        this.formConf.title = data.name || this.formConf.title
        this.formConf.type = data.type || this.formConf.type
        if (data.description) {
          this.formConf.description = data.description
        }
      })
    },
    //更新标题和描述
    saveProjectInfo: debounce(200, true, function () {
      this.showLoading = true
      updateProject({
        formKey: this.formKey,
        name: this.formConf.title,
        description: this.formConf.description
      }).then(() => {
        this.showLoading = false
      })
    }),
    // 处理已经发布的表单
    async handleCheckPublicForm() {
      let noPublish = true
      if (this.tempFormConf.status == 2 && !this.showPublishConfirm) {
        noPublish = false
        this.showPublishConfirm = true
        await this.$confirm('该表单已发布，继续编辑将会停止发布，是否确认？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消'
        })
          .then(async () => {
            await stopPublishFormRequest({ formKey: this.formKey })
            await this.queryProject()
            noPublish = true
          })
          .catch(() => {
            noPublish = false
          })
          .finally(() => {
            this.showPublishConfirm = false
          })
      }
      return noPublish
    },
    handleActiveDataChange(val) {
      // 特殊处理子表单 使修改的数据为子表单组件本身
      let copyValue = jsonSimpleClone(val)
      if (val.isChild) {
        let parentItem = val.parentItem
        let tempVal = deepClone(val)
        delete tempVal.parentItem
        delete tempVal.childIndex
        parentItem.childList[val.childIndex] = tempVal
        let tempParVal = jsonSimpleClone(parentItem)
        tempParVal.childList.forEach((item) => {
          delete item.parentItem
        })
        copyValue = tempParVal
      }
      this.updateProjectItemInfo(copyValue)
    },
    updateProjectItemInfo: debounce(100, true, function (val) {
      this.showLoading = true
      const data = formItemConvertData(val, this.formKey)
      updateProjectItem(data).then(() => {
        this.showLoading = false
      })
    }),
    async deleteProjectItemInfo(val) {
      this.showLoading = true
      const data = formItemConvertData(val, this.formKey)
      try {
        await deleteProjectItem(data)
        return true
      } catch (e) {
        return false
      } finally {
        this.showLoading = false
      }
    },
    async saveProjectItemInfo(item) {
      this.showLoading = true
      let isSuccess = false
      const params = formItemConvertData(item, this.formKey)
      const pItem = item
      await createProjectItem(params).then((res) => {
        this.showLoading = false
        pItem.sort = res.data.sort
        isSuccess = true
      })
      // 如果是分页组件 刷新所有分页的页码
      if (item.typeId === 'PAGINATION') {
        this.updatePaginationList()
      }
      return isSuccess
    },
    updatePaginationList() {
      // 页总数
      const { length } = this.drawingList.filter((item) => item.typeId === 'PAGINATION')
      let curr = 1
      this.drawingList.forEach((item, index) => {
        if (item.typeId === 'PAGINATION') {
          item.totalPageNum = length
          item.currPageNum = curr++
          this.$set(this.drawingList, index, item)
        }
      })
    },
    queryProjectItems() {
      if (!this.formKey) {
        return
      }
      queryProjectItemList({ key: this.formKey }).then((res) => {
        const list = Array.isArray(res && res.data) ? res.data : []
        this.drawingList = list.map((item) => dbDataConvertForItemJson(item)).filter((item) => !!item)
        // 更新分页
        this.updatePaginationList()
      })
    },
    activeFormItem(currentItem) {
      this.activeData = currentItem
      this.activeId = currentItem.config.formId
    },
    changeLabel(currentItem, value) {},
    handleMove(e, originalEvent) {
      if (this.tempFormConf.status == 2) {
        this.handleCheckPublicForm()
        return false
      }
      return true
    },
    onEnd(obj) {
      if (obj.from !== obj.to) {
        this.activeData = tempActiveData
        this.activeId = `${_.toLower(tempActiveData.typeId)}-${new Date().getTime()}`
        // 拖拽到子表单不单独保存
        if (obj.to.className === 'list-main') {
          return
        }
        this.saveProjectItemInfo(tempActiveData).then(() => {
          this.onItemEnd(obj, true)
        })
      }
    },
    handleCenterMove(obj) {
      // 不允许拖到子表单
      if (obj.to.className === 'list-main') {
        return false
      }
    },
    onItemEnd(obj, createNew = false) {
      this.showLoading = true
      // createNew 避免新的组件拉到第一个不排序
      if (obj.oldIndex === obj.newIndex && !createNew) {
        this.showLoading = false
        return
      }
      const params = { formKey: this.formKey }
      if (this.drawingList[obj.newIndex - 1]) {
        params.beforePosition = this.drawingList[obj.newIndex - 1].sort
      }
      if (this.drawingList[obj.newIndex + 1]) {
        params.afterPosition = this.drawingList[obj.newIndex + 1].sort
      }
      params.formItemId = this.drawingList[obj.newIndex].config.formId
      if (params.beforePosition || params.afterPosition) {
        sortProjectItem(params).then((res) => {
          this.drawingList[obj.newIndex].sort = res.data.sort
          if (res.data.refreshAll) {
            this.queryProjectItems()
          }
          this.showLoading = false
        })
      } else {
        this.showLoading = false
      }
    },
    addComponent(item) {
      this.handleCheckPublicForm().then((res) => {
        if (res) {
          const clone = this.cloneComponent(item)
          this.saveProjectItemInfo(clone)
          this.drawingList.push(clone)
          this.activeFormItem(clone)
          // 滑动定位到底部
          this.scrollToBottom()
        }
      })
    },
    scrollToBottom() {
      const div = this.$refs.centerScrollbar.$refs.wrap
      this.$nextTick(() => {
        div.scrollTop = div.scrollHeight
      })
    },
    cloneComponent(origin) {
      const clone = deepClone(origin)
      const config = clone.config
      this.createIdAndKey(clone)

      // 文件上传组件处理
      if (clone.action) {
        clone.action += this.formKey
      }
      clone.placeholder !== undefined && (clone.placeholder += config.label)
      tempActiveData = clone
      return tempActiveData
    },
    createIdAndKey(item) {
      const config = item.config
      // 使用组件类型+时间戳 为ID
      config.formId = `${_.toLower(item.typeId)}${new Date().getTime()}`
      config.renderKey = `${config.formId}${+new Date()}` // 改变renderKey后可以实现强制更新组件
      item.vModel = `${config.formId}`
      return item
    },
    empty() {
      this.$confirm('确定要清空所有组件吗？', '提示', { type: 'warning' }).then(() => {
        this.drawingList = []
      })
    },
    drawingItemCopy(item, list) {
      this.handleCheckPublicForm().then((res) => {
        if (res) {
          let clone = deepClone(item)
          clone = this.createIdAndKey(clone)
          list.push(clone)
          this.activeFormItem(clone)
          this.saveProjectItemInfo(clone)
        }
      })
    },
    async drawingItemDelete(item, list) {
      // this.handleCheckPublicForm().then((res) => {
      //   if (res) {
      const isSuccess = await this.deleteProjectItemInfo(item)
      if (isSuccess) {
        const index = list.findIndex((val) => val.config.formId === item.config.formId)
        list.splice(index, 1)
        this.$nextTick(() => {
          const len = this.drawingList.length
          if (len) {
            this.activeFormItem(this.drawingList[len - 1])
          }
        })
      }

      // }
      // })
    },
    // 类型切换 弃用
    tagChange(newTag) {
      newTag = this.cloneComponent(newTag)
      const config = newTag.config
      newTag.vModel = this.activeData.vModel
      newTag.sort = this.activeData.sort
      config.formId = this.activeId
      config.span = this.activeData.config.span
      this.activeData.config.tag = config.tag
      this.activeData.config.tagIcon = config.tagIcon
      this.activeData.config.document = config.document
      this.activeData.typeId = newTag.typeId
      if (typeof this.activeData.config.defaultValue === typeof config.defaultValue) {
        config.defaultValue = this.activeData.config.defaultValue
      }
      Object.keys(newTag).forEach((key) => {
        if (this.activeData[key] !== undefined) {
          newTag[key] = this.activeData[key]
        }
      })
      this.activeData = newTag
      this.updateProjectItemInfo(newTag)
      this.updateDrawingList(newTag, this.drawingList)
    },
    updateDrawingList(newTag, list) {
      const index = list.findIndex((item) => item.config.formId === this.activeId)
      if (index > -1) {
        list.splice(index, 1, newTag)
      } else {
        list.forEach((item) => {
          if (Array.isArray(item.config.children)) this.updateDrawingList(newTag, item.config.children)
        })
      }
    },
    handleOpenImportItem() {
      this.$refs.importItems.showDialog()
    },
    // 创建Ocr识别所需要的存储字段 由Ocr字段抛出
    handleAddFields(val) {
      //创建字段 保存识别返回字段和表单字段映射关系
      let fieldMapping = {}
      _.keys(val).forEach((key) => {
        let field = val[key]
        let compo = jsonSimpleClone(getComponentsObj()[field.type])
        compo.config.label = field.label
        const clone = this.cloneComponent(compo)
        this.saveProjectItemInfo(clone)
        this.drawingList.push(clone)
        fieldMapping[key] = clone.config.formId
      })
      this.activeData.fieldMapping = fieldMapping
      // 保存
      this.handleActiveDataChange(this.activeData)
    }
  }
}
</script>

<style lang="scss">
@import '../../assets/styles/home.scss';
@import '../../assets/styles/index.scss';

.template-text {
  margin-left: 20px !important;
}

.left-scrollbar .el-scrollbar__thumb {
  display: none;
}
</style>
