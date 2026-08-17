<template>
  <el-tabs tab-position="left" v-model="activeName" @tab-click="handleClick">
    <el-tab-pane label="微信" name="wechatOpenEnvConfig">
      <el-form ref="wechatOpenEnvConfig" :model="form" label-width="120px">
        <el-form-item
          label="AppId"
          prop="clientId"
          :rules="[{ required: true, message: '请输入微信开放平台appid', trigger: 'blur' }]"
        >
          <el-input v-model="form.clientId" placeholder="请输入微信开放平台appid" />
        </el-form-item>
        <el-form-item
          label="Secret"
          prop="clientSecret"
          :rules="[{ required: true, message: '请输入微信开放平台Secret', trigger: 'blur' }]"
        >
          <el-input v-model="form.clientSecret" placeholder="请输入微信开放平台Secret" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit"> 保存 </el-button>
        </el-form-item>
      </el-form>
    </el-tab-pane>
    <el-tab-pane label="企微微信" name="wechatEnterpriseEnvConfig">
      <el-form ref="wechatEnterpriseEnvConfig" :model="form" label-width="120px">
        <el-form-item
          label="企业ID"
          prop="clientId"
          :rules="[{ required: true, message: '请输入企业ID', trigger: 'blur' }]"
        >
          <el-input v-model="form.clientId" placeholder="请输入企业ID" />
        </el-form-item>
        <el-form-item
          label="AgentId"
          prop="agentId"
          :rules="[{ required: true, message: '请输入企微微信AgentId', trigger: 'blur' }]"
        >
          <el-input v-model="form.agentId" placeholder="请输入企微微信AgentId" />
        </el-form-item>
        <el-form-item
          label="Secret"
          prop="clientSecret"
          :rules="[{ required: true, message: '请输入企微微信Secret', trigger: 'blur' }]"
        >
          <el-input v-model="form.clientSecret" placeholder="请输入企微微信Secret" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit"> 保存 </el-button>
        </el-form-item>
      </el-form>
    </el-tab-pane>
  </el-tabs>
</template>

<script>
import ConfigMixin from './ConfigMixin'

export default {
  name: 'ThirdpartyLoginConfig',
  mixins: [ConfigMixin],
  data() {
    return {}
  },
  async created() {
    this.activeName = 'wechatOpenEnvConfig'
    await this.handleClick()
  },
  mounted() {}
}
</script>

<style scoped></style>
