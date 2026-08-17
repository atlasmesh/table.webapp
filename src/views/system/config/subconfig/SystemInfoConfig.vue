<template>
  <el-form ref="systemInfoConfig" :model="form" label-width="120px" v-if="!loading">
    <el-form-item
      label="系统版本"
      prop="name"
      :rules="[{ required: true, message: '请输入系统名称', trigger: 'blur' }]"
    >
      <el-tag type="success" effect="dark"> V{{ appVersion }}</el-tag>
    </el-form-item>
    <el-form-item
      label="系统名称"
      prop="name"
      :rules="[{ required: true, message: '请输入系统名称', trigger: 'blur' }]"
    >
      <el-input v-model="form.name" />
    </el-form-item>
    <el-form-item label="上传logo" prop="logoImg" :rules="[{ required: true, message: '请上传logo', trigger: 'blur' }]">
      <imageUpload v-model="form.logoImg" />
    </el-form-item>
    <el-form-item
      label="登录背景"
      prop="backgroundImage"
      :rules="[{ required: false, message: '请上传登录页背景图', trigger: 'blur' }]"
    >
      <imageUpload v-model="form.backgroundImage" />
    </el-form-item>
    <el-form-item
      label="域名"
      prop="webBaseUrl"
      :rules="[{ required: true, message: '请输入项目前端所在域名', trigger: 'blur' }]"
    >
      <el-input v-model="form.webBaseUrl" placeholder="https://pro.tduckcloud.com/" />
    </el-form-item>
    <el-form-item label="免注册登录" prop="allowThirdPartyLogin">
      <template #label>
        <span>三方授权注册</span>
        <el-tooltip
          effect="dark"
          content="开启后，用户可以使用微信、企业微信等第三方平台进行登录，否则需要注册后进行绑定账号"
          placement="top"
        >
          <i class="el-icon-question" style="margin-left: 5px"></i>
        </el-tooltip>
      </template>
      <el-switch v-model="form.allowThirdPartyLogin" />
    </el-form-item>
    <el-form-item label="三方授权平台" prop="thirdPartyLoginTypeList" v-if="form.thirdPartyLoginTypeList">
      <el-checkbox-group v-model="form.thirdPartyLoginTypeList">
        <el-checkbox v-for="type in thirdPartyLoginTypeList" :label="type.value" :key="type.value">
          {{ type.label }}
        </el-checkbox>
      </el-checkbox-group>
    </el-form-item>
    <el-form-item
      label="版权声明"
      prop="copyright"
      :rules="[{ required: true, message: '请输入版权声明', trigger: 'blur' }]"
    >
      <Tinymce
        v-model="form.copyright"
        :height="192"
        placeholder="Copyright © 2018-2021 tduckcloud.com All Rights Reserved."
      />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="handleSubmit"> 保存</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
import ConfigMixin from './ConfigMixin'
import constants from '@/utils/constants.js'

export default {
  name: 'SystemInfoConfig',
  mixins: [ConfigMixin],
  data() {
    return {
      loading: true,
      thirdPartyLoginTypeList: [
        {
          label: '微信',
          value: 'wechatOpen'
        },
        {
          label: '企业微信',
          value: 'wechatEnterprise'
        }
      ]
    }
  },
  computed: {
    appVersion() {
      return constants.version
    }
  },
  async created() {
    await this.handleClick()
    // 判断是否有thirdPartyLoginTypeList 没有的话给加一个 新版本加的 不然会报错
    if (!this.form.thirdPartyLoginTypeList) {
      this.$set(this.form, 'thirdPartyLoginTypeList', [])
      this.$set(this.form, 'allowThirdPartyLogin', false)
    }
    this.loading = false
  },
  mounted() {}
}
</script>

<style scoped></style>
