<template>
  <div>
    <el-form-item v-if="activeData.accept !== undefined" label="文件类型">
      <el-select
        v-model="activeData.accept"
        :style="{ width: '100%' }"
        clearable
        allow-create
        collapse-tags
        multiple
        placeholder="请选择文件类型"
      >
        <el-option label="图片" value="image/*" />
        <el-option label="视频" value="video/*" />
        <el-option label="音频" value="audio/*" />
        <el-option label="excel" value=".xls,.xlsx" />
        <el-option label="word" value=".doc,.docx" />
        <el-option label="pdf" value=".pdf" />
        <el-option label="txt" value=".txt" />
        <el-option label="ppt" value=".ppt,.pptx" />
      </el-select>
    </el-form-item>
    <el-form-item v-if="activeData.config.fileSize !== undefined" label="文件大小">
      <el-input v-model.number="activeData.config.fileSize" placeholder="请输入文件大小">
        <el-select slot="append" v-model="activeData.config.sizeUnit" :style="{ width: '66px' }">
          <el-option label="KB" value="KB" />
          <el-option label="MB" value="MB" />
          <el-option label="GB" value="GB" />
        </el-select>
      </el-input>
    </el-form-item>
    <el-form-item v-if="activeData['list-type'] !== undefined" label="列表类型">
      <el-radio-group v-model="activeData['list-type']" size="mini">
        <el-radio-button label="text"> text </el-radio-button>
        <el-radio-button label="picture"> picture </el-radio-button>
        <el-radio-button label="picture-card"> picture-card </el-radio-button>
      </el-radio-group>
    </el-form-item>
    <el-form-item v-if="activeData.config.showTip !== undefined" label="显示提示">
      <el-switch v-model="activeData.config.showTip" />
    </el-form-item>
    <el-form-item label="多选文件">
      <el-switch v-model="activeData.multiple" />
    </el-form-item>
    <el-form-item label="文件个数">
      <el-input-number v-model="activeData.limit" />
    </el-form-item>
  </div>
</template>

<script>
export default {
  name: 'ConfigItemUpload',
  props: ['activeData']
}
</script>

<style scoped></style>
