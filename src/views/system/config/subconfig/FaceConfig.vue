<template>
  <el-form ref="faceIdentifyEnvConfig" :model="form" label-width="120px">
    <el-form-item label="appId" prop="appId" :rules="[{ required: true, message: '请输入appId', trigger: 'blur' }]">
      <el-input v-model="form.appId" placeholder="请输入appId" />
    </el-form-item>
    <el-form-item label="apiKey" prop="apiKey" :rules="[{ required: true, message: '请输入apiKey', trigger: 'blur' }]">
      <el-input v-model="form.apiKey" placeholder="请输入apiKey" show-password />
    </el-form-item>
    <el-form-item
      label="secretKey"
      prop="secretKey"
      :rules="[{ required: true, message: '请输入secretKey', trigger: 'blur' }]"
    >
      <el-input v-model="form.secretKey" placeholder="请输入secretKey" show-password />
    </el-form-item>
    <el-form-item label="planId" prop="planId" :rules="[{ required: true, message: '方案id', trigger: 'blur' }]">
      <el-input v-model="form.planId" placeholder="请输入计划id" />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="handleSubmit"> 保存 </el-button>
    </el-form-item>
  </el-form>
</template>

<script>
import ConfigMixin from './ConfigMixin'

export default {
  name: 'FaceConfig',
  mixins: [ConfigMixin],
  data() {
    return {}
  },
  async created() {
    this.activeName = 'faceIdentifyEnvConfig'
    await this.handleClick()
  },
  mounted() {}
}
</script>

<style scoped></style>
