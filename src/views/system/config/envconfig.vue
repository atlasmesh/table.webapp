<template>
  <el-card>
    <el-tabs v-model="activeName" @tab-click="handleTabClick">
      <el-tab-pane label="系统配置" name="systemInfoConfig">
        <system-info-config v-if="activeName === 'systemInfoConfig'" />
      </el-tab-pane>
      <el-tab-pane label="邮件配置" name="emailEnvConfig">
        <el-form ref="emailEnvConfig" :model="form" label-width="80px">
          <el-form-item
            label="Host"
            prop="host"
            :rules="[{ required: true, message: '请输入邮件host', trigger: 'blur' }]"
          >
            <el-input v-model="form.host" placeholder="smtp.88.com" />
          </el-form-item>
          <el-form-item label="port" prop="port" :rules="[{ required: true, message: '请输入port', trigger: 'blur' }]">
            <el-input v-model="form.port" placeholder="465" />
          </el-form-item>
          <el-form-item
            label="用户名"
            prop="username"
            :rules="[{ required: true, message: '请输入用户名', trigger: 'blur' }]"
          >
            <el-input v-model="form.username" placeholder="输入邮箱账号" />
          </el-form-item>
          <el-form-item
            label="授权码"
            prop="password"
            :rules="[{ required: true, message: '请输入授权码', trigger: 'blur' }]"
          >
            <el-input v-model="form.password" placeholder="授权码非账号密码" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSubmit"> 保存 </el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="短信配置" name="smsEnvConfig">
        <el-form ref="smsEnvConfig" :model="form" label-width="120px">
          <el-form-item
            label="短信渠道"
            prop="type"
            :rules="[{ required: true, message: '请选择短信渠道', trigger: 'blur' }]"
          >
            <el-select v-model="form.type" placeholder="请选择短信渠道">
              <el-option label="阿里云" value="ALIYUN" />
              <el-option label="腾讯云" value="TENCENT_CLOUD" />
              <el-option label="中昱维信" value="VEESING" />
            </el-select>
          </el-form-item>
          <el-form-item
            v-if="form.type == 'VEESING'"
            label="appId"
            prop="appId"
            :rules="[{ required: true, message: '请输入appId', trigger: 'blur' }]"
          >
            <el-input v-model="form.appId" placeholder="请输入appId" />
          </el-form-item>
          <el-form-item
            v-if="form.type == 'VEESING'"
            label="appKey"
            prop="secretKey"
            :rules="[{ required: true, message: '请输入appKey', trigger: 'blur' }]"
          >
            <el-input v-model="form.secretKey" placeholder="请输入appKey" show-password />
          </el-form-item>
          <el-form-item
            v-if="form.type == 'ALIYUN'"
            label="AccessKeyID"
            prop="secretId"
            :rules="[{ required: true, message: '请输入AccessKeyID', trigger: 'blur' }]"
          >
            <el-input v-model="form.secretId" placeholder="请输入AccessKeyID" />
          </el-form-item>
          <el-form-item
            v-if="form.type == 'ALIYUN'"
            label="AccessKeySecret"
            prop="secretKey"
            :rules="[{ required: true, message: '请输入AccessKeySecret', trigger: 'blur' }]"
          >
            <el-input v-model="form.secretKey" placeholder="请输入AccessKeySecret" show-password />
          </el-form-item>
          <el-form-item
            v-if="form.type == 'ALIYUN'"
            label="签名"
            prop="sign"
            :rules="[{ required: true, message: '请输入短信签名', trigger: 'blur' }]"
          >
            <el-input v-model="form.sign" placeholder="请输入短信签名" />
          </el-form-item>
          <el-form-item
            v-if="form.type == 'TENCENT_CLOUD'"
            label="SecretId"
            prop="secretId"
            :rules="[{ required: true, message: '请输入SecretId', trigger: 'blur' }]"
          >
            <el-input v-model="form.secretId" placeholder="请输入SecretId" />
          </el-form-item>
          <el-form-item
            v-if="form.type == 'TENCENT_CLOUD'"
            label="SecretKey"
            prop="secretKey"
            :rules="[{ required: true, message: '请输入SecretKey', trigger: 'blur' }]"
          >
            <el-input v-model="form.secretKey" placeholder="请输入SecretKey" />
          </el-form-item>
          <el-form-item
            v-if="form.type == 'TENCENT_CLOUD'"
            label="签名"
            prop="sign"
            :rules="[{ required: true, message: '请输入短信签名', trigger: 'blur' }]"
          >
            <el-input v-model="form.sign" placeholder="请输入短信签名" />
          </el-form-item>
          <el-form-item
            v-if="form.type == 'TENCENT_CLOUD'"
            label="appId"
            prop="appId"
            :rules="[{ required: true, message: '请输入appId', trigger: 'blur' }]"
          >
            <el-input v-model="form.appId" placeholder="请输入appId" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSubmit"> 保存 </el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="文件存储" name="fileEnvConfig">
        <oss-config v-if="activeName === 'fileEnvConfig'" />
      </el-tab-pane>
      <el-tab-pane label="微信公众号" name="wxMpEnvConfig">
        <el-form ref="wxMpEnvConfig" :model="form" label-width="120px">
          <el-form-item
            label="appId"
            prop="appId"
            :rules="[{ required: true, message: '请输入appId', trigger: 'blur' }]"
          >
            <el-input v-model="form.appId" placeholder="请输入appId" />
          </el-form-item>
          <el-form-item
            label="appSecret"
            prop="secret"
            :rules="[{ required: true, message: '请输入appSecret', trigger: 'blur' }]"
          >
            <el-input v-model="form.secret" placeholder="请输入appSecret" show-password />
          </el-form-item>
          <el-form-item
            label="token"
            prop="token"
            :rules="[{ required: true, message: '请输入token', trigger: 'blur' }]"
          >
            <el-input v-model="form.token" placeholder="请输入token" show-password />
          </el-form-item>
          <el-form-item
            label="aesKey"
            prop="aesKey"
            :rules="[{ required: true, message: '请输入AESKey', trigger: 'blur' }]"
          >
            <el-input v-model="form.aesKey" placeholder="请输入AESKey" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSubmit"> 保存 </el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="微信支付" name="wxPayEnvConfig">
        <el-alert :closable="false" title="支付配置需要重启后生效" type="error"></el-alert>
        <el-form ref="wxPayEnvConfig" :model="form" class="mt10" label-width="120px">
          <el-form-item
            label="appId"
            prop="appId"
            :rules="[{ required: true, message: '请输入appId', trigger: 'blur' }]"
          >
            <el-input v-model="form.appId" placeholder="微信公众号的appid" />
          </el-form-item>
          <el-form-item
            label="商户Id"
            prop="mchId"
            :rules="[{ required: true, message: '请输入微信支付商户号', trigger: 'blur' }]"
          >
            <el-input v-model="form.mchId" placeholder="请输入微信支付商户号" />
          </el-form-item>
          <el-form-item
            label="商户秘钥"
            prop="mchKey"
            :rules="[{ required: true, message: '请输入微信支付商户密钥', trigger: 'blur' }]"
          >
            <el-input v-model="form.mchKey" placeholder="请输入微信支付商户密钥" show-password />
          </el-form-item>
          <el-form-item
            label="支付回调地址"
            prop="notifyUrl"
            :rules="[{ required: true, message: '请输入微信支付回调地址', trigger: 'blur' }]"
          >
            <el-input v-model="form.notifyUrl" placeholder="请输入支付回调地址" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSubmit"> 保存 </el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="Ocr识别" name="ocrEnvConfig">
        <el-form ref="ocrEnvConfig" :model="form" label-width="120px">
          <el-form-item
            label="appId"
            prop="appId"
            :rules="[{ required: true, message: '请输入appId', trigger: 'blur' }]"
          >
            <el-input v-model="form.appId" placeholder="请输入appId" />
          </el-form-item>
          <el-form-item
            label="apiKey"
            prop="apiKey"
            :rules="[{ required: true, message: '请输入apiKey', trigger: 'blur' }]"
          >
            <el-input v-model="form.apiKey" placeholder="请输入apiKey" show-password />
          </el-form-item>
          <el-form-item
            label="secretKey"
            prop="secretKey"
            :rules="[{ required: true, message: '请输入secretKey', trigger: 'blur' }]"
          >
            <el-input v-model="form.secretKey" placeholder="请输入secretKey" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSubmit"> 保存 </el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="人脸验证" name="faceIdentifyEnvConfig">
        <face-config v-if="activeName === 'faceIdentifyEnvConfig'" />
      </el-tab-pane>
      <el-tab-pane label="微信小程序" name="wxMaEnvConfig">
        <el-form ref="wxMaEnvConfig" :model="form" label-width="120px">
          <el-form-item
            label="Appid"
            prop="appid"
            :rules="[{ required: true, message: '请输入微信小程序appid', trigger: 'blur' }]"
          >
            <el-input v-model="form.appid" placeholder="请输入微信小程序appid" />
          </el-form-item>
          <el-form-item
            label="secret"
            prop="secret"
            :rules="[{ required: true, message: '请输入微信小程序secret', trigger: 'blur' }]"
          >
            <el-input v-model="form.secret" placeholder="请输入微信小程序secret" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSubmit"> 保存 </el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="三方登录" name="thirdpartyLoginConfig">
        <thirdparty-login-config v-if="activeName === 'thirdpartyLoginConfig'" />
      </el-tab-pane>
    </el-tabs>
  </el-card>
</template>

<script>
import ConfigMixin from './subconfig/ConfigMixin'
import SystemInfoConfig from './subconfig/SystemInfoConfig.vue'
import OssConfig from '@/views/system/config/subconfig/OssConfig.vue'
import ThirdpartyLoginConfig from '@/views/system/config/subconfig/ThirdpartyLogin.vue'
import FaceConfig from '@/views/system/config/subconfig/FaceConfig.vue'

export default {
  name: 'ConfigForm',
  components: { FaceConfig, ThirdpartyLoginConfig, SystemInfoConfig, OssConfig },
  mixins: [ConfigMixin],
  methods: {
    handleTabClick() {
      if (!['systemInfoConfig', 'fileEnvConfig', 'thirdpartyLoginConfig', 'faceEnvConfig'].includes(this.activeName)) {
        this.handleClick()
      }
    }
  }
}
</script>

<style scoped>
.el-input {
  width: 50%;
}
</style>
