<template>
  <div>
    <el-dialog v-if="dialogVisible" :visible.sync="dialogVisible" class="t-dialog" title="导出" width="30%">
      默认导出当前页筛选出来的数据，建议导出筛选后的数据，可以调整当页大小导出更多数据，
      <span class="text-danger">导出全量数据可能会导致占用太多资源，影响系统正常使用！</span>
      <el-form class="mt10">
        <el-form-item label="导出模式">
          <el-switch
            v-model="allDownload"
            active-color="#ed5565"
            active-text="导出全量数据"
            inactive-text="导出当前页数据"
            @change="changeAllDownload"
          />
        </el-form-item>
        <el-form-item label="文件命名">
          <el-radio-group v-model="queryParams.fileNameType">
            <el-radio :label="1"
              >默认命名
              <el-tooltip
                class="item"
                content="默认为唯一标识+上传文件名，如42d01236aec846c8a01d93541bf13a2d未命名.xlsx，唯一文件名是为了避免不同用户上传同名覆盖"
                effect="dark"
                placement="top-start"
              >
                <i class="el-icon-question"
              /></el-tooltip>
            </el-radio>
            <el-radio :label="2">自定义命名</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="queryParams.fileNameType == '2'" label="动态命名">
          {{ queryParams.dynamicFileName }}
          <el-button type="text" @click="handleOpenDynamicFiledEditor"><i class="el-icon-edit"></i>设置</el-button>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleDownload">确 定</el-button>
      </span>
    </el-dialog>
    <dynamic-filed-editor
      ref="dynamicFiledEditor"
      :fields="fields"
      :mode="`text/plain`"
      :value="queryParams.dynamicFileName"
      @save="
        (val) => {
          queryParams.dynamicFileName = val
        }
      "
    >
      <template #tips>
        选择字段导出文件时会动态替换文件名中的字段值，如：文件名为“${姓名}-${年龄}”，导出时会替换为“张三-18”
      </template>
    </dynamic-filed-editor>
  </div>
</template>

<script>
import { downloadFormDataFileRequest } from '@/api/project/data'
import DynamicFiledEditor from '@/formgen/src/components/formula/DynamicFiledEditor.vue'

export default {
  name: 'DownloadFile',
  components: { DynamicFiledEditor },
  props: {
    queryParams: {
      type: Object,
      default: () => {}
    },
    fields: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      //全量导出
      allDownload: false,
      dialogVisible: false
    }
  },
  methods: {
    openDownloadFile() {
      this.$set(this.queryParams, 'fileNameType', 1)
      this.$set(this.queryParams, 'dynamicFileName', '')
      this.dialogVisible = true
    },
    changeAllDownload(val) {
      if (val) {
        this.queryParams.size = null
        this.queryParams.current = null
      }
    },
    handleOpenDynamicFiledEditor() {
      this.$refs.dynamicFiledEditor.open()
    },
    handleDownload() {
      this.dialogVisible = false
      let params = JSON.parse(JSON.stringify(this.queryParams))
      if (this.allDownload) {
        params.size = null
        params.current = null
      }
      downloadFormDataFileRequest(this.queryParams).then((res) => {
        this.$process({
          tips: '* 导出当前筛选出的全部附件',
          message: '附件导出中',
          key: res.data
        })
      })
    }
  }
}
</script>

<style scoped></style>
