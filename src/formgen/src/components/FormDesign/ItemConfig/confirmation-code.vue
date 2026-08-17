<template>
  <div>
    <el-form-item v-if="activeData.validityType !== undefined" label="选择有效期类型">
      <el-select v-model="activeData.validityType" placeholder="请选择">
        <el-option label="固定有效期" value="DEFINITE_DATE"></el-option>
        <el-option label="动态有效期" value="MOVEMENT_DATE"></el-option>
      </el-select>
    </el-form-item>
    <el-form-item v-if="activeData.validityType === 'MOVEMENT_DATE'" label="动态有效期">
      <el-input-number v-model="activeData.dynamicDay" placeholder="请输入有效期时间" />
      <span class="ml10">天</span>
    </el-form-item>
    <el-form-item v-if="activeData.validityType === 'DEFINITE_DATE'" label="固定有效期">
      <el-date-picker
        style="width: 14rem"
        v-model="activeData.definiteDate"
        type="datetime"
        placeholder="选择过期时间"
        value-format="yyyy-MM-dd HH:mm:ss"
      >
      </el-date-picker>
    </el-form-item>
    <!--    <el-form-item v-if="activeData.reConfirm !== undefined" label="二次确认">-->
    <!--      <el-checkbox v-model="activeData.reConfirm">需要二次确认才能完成核销</el-checkbox>-->
    <!--    </el-form-item>-->
    <el-form-item v-if="activeData.confirmationCodeType !== undefined" label="核销码类型">
      <el-radio-group v-model="activeData.confirmationCodeType">
        <el-radio label="BAR_CODE">条形码</el-radio>
        <el-radio label="QR_CODE">二维码</el-radio>
      </el-radio-group>
    </el-form-item>
    <div class="descriptive-text">
      <el-divider>显示文案</el-divider>
      <div>
        <tinymce
          :id="activeData.formId"
          :key="activeData.formId"
          v-model="activeData.displayText"
          placeholder="请输入描述文本"
        />
      </div>
    </div>
  </div>
</template>

<script>
import tinymce from '../../tinymce/index'

export default {
  name: 'ConfigItemConfirmationCode',
  props: ['activeData'],
  components: {
    tinymce
  },
  methods: {}
}
</script>

<style lang="scss" scoped>
.descriptive-text {
  ::v-deep {
    .tox .tox-tbtn {
      height: 28px;
    }
  }
}
</style>
