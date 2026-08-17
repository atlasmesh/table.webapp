<template>
  <div class="write-container">
    <h1 id="inActiveTime" style="display: none" />
    <div v-cloak v-if="writeStatus == 0">
      <el-result :title="writeNotStartPrompt" icon="error" />
    </div>
    <div v-cloak v-if="writeStatus == 3">
      <el-card class="pwdinput-card text-center">
        <div slot="header" class="clearfix">
          <span> 请输入密码填写</span>
        </div>
        <el-input v-model="writePassword" placeholder="请输入密码填写" />
        <el-button class="width50 mt20" type="primary" @click="handleCheckWritePwd"> 确定</el-button>
      </el-card>
    </div>
    <div v-if="writeStatus == 1" class="form-container">
      <biz-project-form
        v-if="formConfig.formKey"
        ref="bizProjectForm"
        :form-config="formConfig"
        @submit="submitForm"
        @completed="handleFormLoadCompleted"
      />
      <form-qrcode />
      <!--    商品支付-->
      <goods-pay ref="goodsPay" @paySuccess="handlePaymentSuccess" />
    </div>
    <div v-cloak v-if="writeStatus == 2" class="title-icon-view">
      <submit-result
        v-if="writeStatus == 2"
        :form-key="formKey"
        :form-data="submitFormData.originalData"
        :result-data="submitResult"
        :setting-config="userFormSetting"
      />
    </div>
  </div>
</template>

<script>
import BizProjectForm from '@/formgen/src/components/BizProjectForm'
import GoodsPay from './GoodsPay'
import { getTempFormData, removeFormData, removeTempFormData, saveTempFormData } from '@/formgen/src/utils/db'
import TduckFormMixin from '../TduckFormMixin'
import ExpandMixin from './ExpandMixin'
import WxFormMixin from './WxFormMixin'

import { createFormResultRequest, publicCreateFormResultRequest, viewFormResultRequest } from '@/api/project/data'
import { checkWritePwdRequest, getPublicSettingsRequest, getWriteSettingStatusRequest } from '@/api/project/setting'
import FormQrcode from './FormQrcode.vue'
import { checkWriteCountCap, saveWriteCount } from '@/views/form/write/DeviceWriteCount'
import SubmitResult from '@/views/form/write/SubmitResult.vue'
import { getFaceIdentifyInfo, getFaceIdentifyUrl } from '@/api/project/form'

const uaParser = require('ua-parser-js')
const ua = uaParser(navigator.userAgent)

require('@/utils/ut')

export default {
  name: 'WriteView',
  components: {
    SubmitResult,
    FormQrcode,
    BizProjectForm,
    GoodsPay
  },
  // 此处混入一些逻辑
  mixins: [TduckFormMixin, ExpandMixin, WxFormMixin],
  props: {
    // 1：公开填写 2：指定成员填写
    writeType: {
      type: Number,
      default: 1
    }
  },
  data() {
    return {
      formKey: '',
      writePassword: '',
      inActiveTime: 0,
      formConfig: {
        formKey: '',
        preview: false,
        showBtns: true
      },
      writeStatus: 1,
      // 不允许填写的提示信息
      writeNotStartPrompt: '',
      userFormSetting: {},
      //待提交表单数据
      submitFormData: {
        completeTime: null,
        formKey: null,
        submitOs: ua.os.name,
        submitBrowser: ua.browser.name,
        submitUa: ua,
        wxUserInfo: null,
        wxOpenId: null,
        originalData: null
      },
      // 提交后返回的数据
      submitResult: {
        //随机编号
        randomNumberText: '',
        //考试成绩
        examScoreText: ''
      }
    }
  },
  async created() {
    this.formKey = this.$route.query.key || this.$route.params.key
    let callbackRes = await this.handleCallBack()
    if (callbackRes.data) {
      return
    }
    // 检查是否能进入填写
    this.queryProjectSettingStatus()
    // 查询相关设置 检查是否能打开等
    let settingRes = await this.queryProjectSetting()
    // 非微信环境不加载微信相关 加快访问速度
    this.handleSettingWxConfig(settingRes.data)
    viewFormResultRequest(this.formKey).then(() => {})
  },
  methods: {
    queryProjectSettingStatus() {
      // 是否能进入填写
      getWriteSettingStatusRequest({
        formKey: this.formKey,
        type: this.writeType,
        wxOpenId: this.wxUserInfo ? this.wxUserInfo.openid : ''
      }).then((res) => {
        if (res.msg) {
          this.writeNotStartPrompt = res.msg
          this.writeStatus = 0
        }
      })
    },
    async queryProjectSetting() {
      // 填写设置
      let res = await getPublicSettingsRequest(this.formKey)
      this.formConfig.formKey = this.formKey
      if (res.data) {
        this.userFormSetting = res.data
        this.formConfig.setting = res.data
        // 设备填写次数校验
        this.checkDeviceWriteLimit()
        // 开启了密码填写
        if (res.data && res.data.passwordWriteStatus) {
          this.writeStatus = 3
        }
      }
      // 检查微信的设置比如仅微信打开 记录授权等
      this.checkWxWriteSetting(res.data)
      return res
    },
    /**
     * 检查设备填写次数
     */
    checkDeviceWriteLimit() {
      if (this.userFormSetting.deviceWriteCountLimitStatus) {
        const flag = checkWriteCountCap(this.formKey, this.userFormSetting.deviceWriteCountLimit)
        if (flag) {
          this.writeNotStartPrompt = this.userFormSetting.deviceWriteCountLimitText
          this.writeStatus = 0
        }
        return flag
      }
    },
    handleCheckWritePwd() {
      checkWritePwdRequest({
        formKey: this.formKey,
        password: this.writePassword
      }).then((res) => {
        this.writeStatus = 1
      })
    },
    handleFormLoadCompleted() {
      // 初始化支付 获取OpenId
      this.$refs.goodsPay.wxJsApiPay()
    },
    handlePaymentSuccess(resData) {
      this.handleSubmitSuccess(resData || {})
    },
    async submitForm(data) {
      // 完成时间
      this.submitFormData.completeTime = document.getElementById('inActiveTime').innerText
      this.submitFormData.wxUserInfo = this.wxUserInfo
      this.submitFormData.wxOpenId = this.wxUserInfo ? this.wxUserInfo.openid : ''
      this.submitFormData.originalData = data.formModel
      this.submitFormData.formKey = data.formKey || this.formKey
      this.submitFormData.formId = data.formId
      this.submitFormData.formType = this.$refs.bizProjectForm.formConf.formType
      const beforeCheck = await this.handleSubmitBefore(data)
      if (!beforeCheck) {
        return
      }
      let res = null
      if (this.writeType === 1) {
        res = await publicCreateFormResultRequest(this.submitFormData)
      } else {
        res = await createFormResultRequest(this.submitFormData)
      }
      this.handleSubmitSuccess(res.data, data.formModel)
    },
    // 提交成功后处理
    handleSubmitSuccess(resData, submitData = {}) {
      this.submitResult = resData
      // 删除临时缓存数据
      removeFormData(this.formKey)
      // 如果开启了设备填写次数限制 则保存记录
      saveWriteCount(this.formKey)
      this.writeStatus = 2
    },
    // 提交前的出处理 比如支付 人脸验证登
    async handleSubmitBefore(data) {
      // 移除掉了逻辑没成立的数据 避免没成立的支付也计算进去 支付逻辑
      if (
        this.$refs.goodsPay.openPay(
          {
            ...this.submitFormData,
            originalData: this.$refs.bizProjectForm.getLogicShowData({ ...data.formModel })
          },
          this.formKey
        )
      ) {
        return false
      }
      // 支付逻辑结束
      // 人脸逻辑
      let isFaceCheck = false
      Object.keys(data.formModel).forEach((key) => {
        if (key.indexOf('face_identify') > -1) {
          isFaceCheck = true
        }
      })
      if (isFaceCheck) {
        const res = await getFaceIdentifyUrl({ url: window.location.href })
        window.location.href = res.data
        saveTempFormData(this.submitFormData, this.formKey)
        return false
      }
      return true
    },
    // 处理回调这个页面 用来处理一些需要跳转到别的页面完成某些操作才能提交的操作
    async handleCallBack() {
      const backType = this.$route.query.backType || 0
      // 人脸识别
      if (backType == 1) {
        // 获取人脸识别的信息
        const faceRes = await getFaceIdentifyInfo({ token: this.$route.query.faceId })
        // 存储到表单
        let tempData = getTempFormData(this.formKey)
        if (!tempData) {
          return false
        }
        Object.keys(tempData.originalData).forEach((key) => {
          if (key.indexOf('face_identify') > -1) {
            tempData.originalData[key] = faceRes.data
          }
        })
        let submitRes = await publicCreateFormResultRequest(tempData)
        removeTempFormData(this.formKey)
        this.handleSubmitSuccess(submitRes.data, tempData.originalData)
        return true
      }
      return false
    }
  }
}
</script>

<style lang="scss" scoped>
.write-container {
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
  overflow-x: hidden;
}

.title-icon-view {
  display: flex;
  align-items: center;
  align-content: center;
  justify-content: center;
  flex-direction: column;
  height: 100%;
  width: 100%;
}

.icon-view {
  width: 59px;
  height: 59px;
  border-radius: 100px;
  background-color: #0076ff;
  display: flex;
  align-content: center;
  align-items: center;
  justify-content: center;
}

.success-icon {
  text-align: center;
  color: white;
  font-size: 30px;
}

.pwdinput-card {
  width: 350px;
  margin: 200px auto;
  min-height: 200px;
}
</style>
