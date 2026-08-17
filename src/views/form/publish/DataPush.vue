<template>
  <el-card>
    <div slot="header">
      <span>数据推送</span>
      <span class="desc-text ml10">将数据以JSON格式推送给三方系统</span>
    </div>
    <el-alert
      title="温馨提示"
      class="m5"
      :closable="false"
      style="width: 98%"
      description="数据提交后，将向填写的webhook地址发送 JSON 格式的填写结果,content-type为json。 该服务器需要返回200状态作为响应。否则平台认为出现异常，最多重试3次"
    >
    </el-alert>
    <div class="p10">
      <el-form :model="form" :rules="rules" size="mini" ref="webhookForm">
        <el-row>
          <el-col :span="5">
            <el-form-item label="" prop="name">
              <el-switch
                v-model="form.enabled"
                active-color="#13ce66"
                active-text="开启"
                inactive-text="关闭"
              ></el-switch>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="form.enabled">
          <el-col :span="5">
            <el-form-item size="medium" label="请求类型" prop="requestType">
              <el-select v-model="form.requestType" placeholder="活动区域">
                <el-option label="POST" value="POST"></el-option>
                <el-option label="GET" value="GET"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="18">
            <el-form-item label="推送地址" prop="url" style="margin-top: 4px">
              <el-input
                style="margin-top: 4px"
                size="medium"
                v-model="form.url"
                placeholder="请输入推送的数据的API地址"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item>
          <el-button size="medium" type="primary" @click="handleSave" v-re-click>保存设置</el-button>
          <el-button size="medium" @click="handleSendTest">发送测试</el-button>
        </el-form-item>
      </el-form>
    </div>
  </el-card>
</template>

<script>
import { getWebHook, saveWebHook, sendTestWebHook } from '../../../api/tool/webhook'

export default {
  name: 'DataPush',
  components: {},
  data() {
    return {
      form: {
        sourceType: '',
        sourceId: '',
        enabled: false,
        requestType: 'POST',
        url: ''
      },
      rules: {
        requestType: [{ required: true, message: '请选择请求类型', trigger: 'blur' }],
        url: [
          { required: true, message: '请输入推送地址', trigger: 'blur' },
          { type: 'url', message: '请输入正确的url地址', trigger: ['blur', 'change'] }
        ]
      }
    }
  },
  created() {
    this.form.sourceType = 'form'
    this.form.sourceId = this.$route.query.key
    this.handleQuery()
  },
  methods: {
    handleQuery() {
      getWebHook(this.form.sourceType, this.form.sourceId).then((res) => {
        if (res.data) {
          this.form = res.data
        }
      })
    },
    handleSendTest() {
      if (this.form.enabled === false) {
        this.msgError('请先开启数据推送')
        return
      }
      this.$refs.webhookForm.validate((valid) => {
        if (valid) {
          sendTestWebHook(this.form).then((res) => {
            if (res.data) {
              this.msgSuccess('发送成功')
            } else {
              this.msgError('发送失败,请检查地址是否正确，并且服务器是否正常和正确响应')
            }
          })
        } else {
          return false
        }
      })
    },
    handleSave() {
      this.$refs.webhookForm.validate((valid) => {
        if (valid) {
          saveWebHook(this.form).then((res) => {
            this.msgSuccess('保存成功')
          })
        } else {
          return false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped></style>
