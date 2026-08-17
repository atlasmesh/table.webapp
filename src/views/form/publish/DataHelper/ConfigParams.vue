<template>
  <div>
    <el-dialog :visible.sync="dialogVisible" append-to-body clas="t-dialog" title="配置模版变量">
      <div class="desc-text">
        请选择表单中的组件字段，将动态替换掉消息模板中的值
        <el-link href="/system/template" type="primary" :underline="false" target="_blank"> 去配置消息模板 </el-link>
      </div>
      <el-form v-if="!loading" class="mt10" label-position="top">
        <div v-if="dynamicFields.length == 0">
          <el-empty slot="empty" description="该模板暂未配置变量参数，请先至消息中心完成变量参数配置" />
        </div>

        <el-form-item v-for="field in dynamicFields" :key="field">
          <template #label>
            模板变量
            <el-tag type="info">
              {{ field }}
            </el-tag>
            = 表单组件
            <el-select v-model="templateParamMapping[field]">
              <el-option v-for="item in fields" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </template>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import UserChooseTable from '@/views/system/user/chooseTable.vue'

export default {
  name: 'ReminderPersons',
  components: { UserChooseTable },
  props: {
    templateList: {
      type: Array,
      default: () => []
    },
    selectTemplateId: {
      type: Number,
      default: 0
    },
    // 表单字段列表
    fields: {
      type: Array,
      default: () => []
    }
    //
  },
  data() {
    return {
      templateParamMapping: {},
      dialogVisible: false,
      dynamicFields: [],
      loading: true
    }
  },
  created() {},
  methods: {
    show(params) {
      this.dialogVisible = true
      this.loading = true
      let item = this.templateList.find((item) => item.id === this.selectTemplateId)
      if (item) {
        this.dynamicFields = []
        const regex = /\${([^}]+)}/g
        const matches = item.templateContent.matchAll(regex)
        for (const match of matches) {
          const extractedString = match[1]
          this.dynamicFields.push(extractedString)
        }
      }
      let initVal = params || {}
      this.dynamicFields.forEach((field) => {
        this.$set(this.templateParamMapping, field, initVal[field])
      })
      this.loading = false
    },
    handleSubmit() {
      this.dialogVisible = false
      this.$emit('submit', this.templateParamMapping)
    }
  }
}
</script>

<style lang="scss" scoped></style>
