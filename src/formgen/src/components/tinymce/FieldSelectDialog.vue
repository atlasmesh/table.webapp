<template>
  <!--  写一个dialog-->
  <el-dialog v-if="dialogVisible" :visible.sync="dialogVisible" append-to-body title="关联字段" width="30%">
    <div class="desc-text" style="margin-bottom: 10px">
      请选择一个您需要进行关联的组件，最终将在标题中展示该组件选中的值，例如：您喜欢吃的水果(变量：水果组件值)
    </div>
    <el-form label-position="top">
      <el-row>
        <el-col :span="6" style="margin-top: 15px"> 关联表单组件 </el-col>
        <el-col :span="12">
          <el-form-item prop="field" class="item-select">
            <el-select v-model="field" placeholder="请选择显示字段" value-key="formItemId">
              <el-option v-for="item in allFields" :key="item.formItemId" :label="item.textLabel" :value="item" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6" style="margin-top: 15px"> 选中的值 </el-col>
      </el-row>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="handleSubmit">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { listProjectItemRequest } from '@/api/project/form'

export default {
  name: 'FieldSelectDialog',
  components: {},
  props: {
    formItemId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      allFields: [],
      formKey: '',
      field: null,
      dialogVisible: false
    }
  },
  created() {},
  methods: {
    open() {
      this.formKey = this.$route.query.key
      this.dialogVisible = true
      listProjectItemRequest({ key: this.formKey }).then((res) => {
        this.allFields = res.data.filter((item) => {
          return item.type !== 'PAGINATION' && this.formItemId !== item.formItemId
        })
      })
    },
    handleSubmit() {
      this.$emit(
        'submit',
        `<formvariable contenteditable='false' fieldid='${this.field.formItemId}'>${this.field.textLabel}</formvariable>`
      )
      this.dialogVisible = false
    }
  }
}
</script>

<style lang="scss" scoped>
.item-select {
  margin-top: 5px;
}
</style>
