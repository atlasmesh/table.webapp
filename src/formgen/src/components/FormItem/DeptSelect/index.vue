<template>
  <div>
    <el-input v-model="showValue" readonly :disabled="disabled" @click.native="handleShow" />
    <el-dialog :visible.sync="dialogVisible" title="部门选择" width="30%" append-to-body>
      <el-tree ref="deptTree" :data="data" :props="defaultProps" default-expand-all show-checkbox />
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getDeptTreeRequest } from '../../../api'
import _ from 'lodash'
import mixin from '../mixin'

export default {
  name: 'TDeptSelect',
  props: {
    disabled: {
      type: Boolean,
      default: false
    }
  },
  mixins: [mixin],
  data() {
    return {
      data: [],
      showValue: '',
      dialogVisible: false,
      defaultProps: {
        children: 'children',
        label: 'name',
        disabled: this.isDisabled
      }
    }
  },
  created() {
    this.loadTree()
    this.showValue = (Array.isArray(this.value) ? this.value : []).map((item) => item.name).join(',')
  },
  methods: {
    async loadTree() {
      try {
        const res = await getDeptTreeRequest()
        this.data = Array.isArray(res.data) ? res.data : []
      } catch (_) {
        this.data = []
      }
    },
    isDisabled(data, node) {
      return false
    },
    handleShow() {
      if (this.disabled) return
      this.dialogVisible = true
    },
    handleSubmit() {
      this.changeValue = this.$refs.deptTree.getCheckedNodes(true).map((item) => {
        return { name: item.name, id: item.id }
      })
      this.dialogVisible = false
      if (this.changeValue) {
        this.showValue = this.changeValue.map((item) => item.name)
      }
    }
  }
}
</script>

<style scoped></style>
