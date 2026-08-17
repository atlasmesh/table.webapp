<template>
  <el-dialog :visible.sync="dialogVisible" class="t-dialog" title="导出数据" width="45%">
    <el-form ref="form" :model="exportDataParams" class="export-form" label-width="80px">
      <el-form-item label="文件名">
        <el-input v-model="exportDataParams.filename" placeholder="请输入文件名"></el-input>
      </el-form-item>
      <el-form-item label="保存类型">
        <el-select v-model="exportDataParams.type" placeholder="请选择保存类型">
          <el-option label="Excel 工作簿(*.xlsx)" value="xlsx"></el-option>
          <el-option label="CSV (逗号分隔)(*.csv)" value="csv"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item v-if="exportDataParams.type === 'xlsx'" label="标题">
        <el-input v-model="exportDataParams.sheetName" placeholder="请输入标题"></el-input>
      </el-form-item>
      <el-form-item label="选择数据">
        <el-select v-model="exportDataParams.mode" placeholder="请选择数据范围">
          <el-option label="当前数据（当前页的数据）" value="current"></el-option>
          <el-option label="选中数据（当前页选中的数据）" value="selected"></el-option>
          <el-option label="全量数据（包括所有分页的数据）" value="all"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="异步导出">
        <el-switch v-model="exportDataParams.asyncExport" />
      </el-form-item>
      <el-form-item label="选择字段">
        <div class="checked-column-warp">
          <el-checkbox
            v-model="checkAll"
            :indeterminate="isIndeterminate"
            class="check-all p5"
            @change="handleCheckAllChange"
            >全选
          </el-checkbox>
          <el-scrollbar class="m5" style="height: 220px">
            <el-checkbox-group v-model="exportDataParams.columns">
              <el-checkbox v-for="filed in exportFieldList" :key="filed.value" :label="filed.value">
                {{ filed.label }}
              </el-checkbox>
            </el-checkbox-group>
          </el-scrollbar>
        </div>
      </el-form-item>
    </el-form>
    <span slot="footer">
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="handleExportData">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { exportDataRequest } from '@/api/project/data'
import { VXETable } from 'vxe-table'

export default {
  name: 'ExportData',
  props: {
    // 导出字段列表
    exportFieldList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      checkAll: false,
      checkedColumns: [],
      isIndeterminate: true,
      exportDataParams: {},
      defaultConfig: {
        filename: '',
        type: 'xlsx',
        mode: 'current',
        sheetName: '',
        columns: [],
        asyncExport: false
      },
      dialogVisible: false
    }
  },
  methods: {
    openExportDialog(exportConfig) {
      this.dialogVisible = true
      this.isIndeterminate = true
      this.checkAll = true
      this.exportDataParams = { ...this.defaultConfig, ...exportConfig }
      this.exportDataParams.columns = this.exportFieldList.map((item) => item.value)
    },
    handleCheckAllChange(val) {
      this.exportDataParams.columns = val ? this.exportFieldList.map((item) => item.value) : []
      this.isIndeterminate = false
    },
    handleExportData() {
      this.dialogVisible = false
      if (!this.exportDataParams.filename) {
        const getTime = () => {
          const now = new Date()
          return `${now.getFullYear()}${
            now.getMonth() + 1
          }${now.getDate()}${now.getHours()}${now.getMinutes()}${now.getSeconds()}${
            Math.floor(Math.random() * 90000) + 10000
          }`
        }
        // 默认导出文件名为当前时间加上文件类型
        this.exportDataParams.filename = `导出文件${getTime()}`
      }
      VXETable.modal.message({
        content: '文件导出中',
        status: 'loading',
        duration: -1,
        id: 'export-loading'
      })
      exportDataRequest(this.exportDataParams).then((response) => {
        VXETable.modal.close('export-loading')
        if (this.exportDataParams.asyncExport) {
          this.$notify.info({
            position: 'top-right',
            title: '导出准备中',
            offset: 50,
            dangerouslyUseHTMLString: true,
            message: '您可以进行其他操作，准备工作会在后台进行。 准备完成后，您可以在我的消息中查看并下载。'
          })
          return
        } else {
          if (this.exportDataParams.type == 'csv') {
            this.download(response, this.exportDataParams.filename, '.csv')
          } else {
            this.download(response, this.exportDataParams.filename)
          }
          VXETable.modal.message({ content: '导出完成', status: 'success' })
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .export-form .el-form-item .el-form-item__label {
  font-weight: 750;
}

.checked-column-warp {
  border: 1px solid #dcdfe6;
  border-radius: 2px;

  .check-all {
    background-color: #f8f8f9;
  }

  .el-checkbox {
    display: block;
  }

  height: 270px;
}
</style>
