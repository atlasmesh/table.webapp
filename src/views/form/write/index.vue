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
        @load-error="handleFormLoadError"
      />
      <form-qrcode />
      <!--    商品支付-->
    </div>
    <goods-pay v-if="paymentRecoveryReady && writeStatus !== 2" ref="goodsPay" @paySuccess="handlePaymentSuccess" />
    <div v-cloak v-if="writeStatus == 2" class="title-icon-view">
      <submit-result
        v-if="writeStatus == 2"
        :form-key="formKey"
        :form-data="submitFormData.originalData"
        :result-data="submitResult"
        :setting-config="userFormSetting"
      />
      <el-button class="mt20" @click="startAnotherSubmission">再填一份</el-button>
    </div>
  </div>
</template>

<script>
import BizProjectForm from '@/formgen/src/components/BizProjectForm'
import GoodsPay from './GoodsPay'
import { recoverSubmission, resetCompletedSubmission } from '@/api/project/submission'
import { currentPayment, paymentStatus, resetCompletedPayment } from '@/api/project/payment'
import { submissionActivity } from '@/utils/submission-activity'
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
      submissionPending: false,
      paymentRecoveryReady: false,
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
    try {
      const payment = currentPayment(this.formKey)
      if (payment) {
        try {
          const status = await paymentStatus(this.formKey)
          if (status && status.state === 'COMPLETED' && status.receipt && status.receipt.id) {
            await this.queryProjectSetting()
            this.handleSubmitSuccess(status.receipt, {}, false)
            return
          }
        } catch (_) {
          /* keep original payment for polling and same-order retry */
        }
      }
      this.paymentRecoveryReady = true
      const recovered = await recoverSubmission(this.formKey, this.writeType === 1)
      if (recovered) {
        await this.queryProjectSetting()
        this.submitFormData.originalData = {}
        this.handleSubmitSuccess(recovered, {}, false)
        return
      }
      if (this.$route.query.backType == 1) {
        await this.queryProjectSetting()
        // Do not persist the form password across the external face-verification redirect.
        if (this.userFormSetting.passwordWriteStatus && !this.writePassword) return
      }
      let callbackRes = await this.handleCallBack()
      if (callbackRes) {
        return
      }
      // 检查是否能进入填写
      await this.queryProjectSettingStatus()
      if (this.writeStatus === 0) return
      // 查询相关设置 检查是否能打开等
      let settingRes = await this.queryProjectSetting()
      // 非微信环境不加载微信相关 加快访问速度
      this.handleSettingWxConfig(settingRes.data)
      await viewFormResultRequest(this.formKey).catch(() => {})
    } catch (error) {
      this.writeStatus = 0
      this.writeNotStartPrompt = error.message || '加载失败，请刷新后重试'
    }
  },
  methods: {
    async queryProjectSettingStatus() {
      // 是否能进入填写
      const res = await getWriteSettingStatusRequest({
        formKey: this.formKey,
        type: this.writeType,
        wxOpenId: this.wxUserInfo ? this.wxUserInfo.openid : ''
      })
      if (res.msg) {
        this.writeNotStartPrompt = res.msg
        this.writeStatus = 0
      }
      return res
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
      })
        .then(async () => {
          if (!(await this.handleCallBack())) this.writeStatus = 1
        })
        .catch(() => {})
    },
    handleFormLoadCompleted() {
      // 初始化支付 获取OpenId
      if (this.$refs.goodsPay) this.$refs.goodsPay.wxJsApiPay()
    },
    handleFormLoadError(error) {
      this.writeStatus = 0
      this.writeNotStartPrompt = (error && error.message) || '表单加载失败，请刷新后重试'
    },
    handlePaymentSuccess(resData, recovered = false) {
      this.handleSubmitSuccess(resData || {}, {}, !recovered)
    },
    async submitForm(data) {
      if (this.submissionPending) return
      this.submissionPending = true
      submissionActivity.active++
      try {
        data = JSON.parse(JSON.stringify(data))
        // 完成时间
        this.submitFormData = { ...this.submitFormData, writePassword: this.writePassword }
        const timer = document.getElementById('inActiveTime')
        this.submitFormData.completeTime = timer ? Number(timer.innerText) || 0 : 0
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
      } catch (_) {
        // The request layer displays the error; preserve the attempt for retry.
      } finally {
        this.submissionPending = false
        submissionActivity.active--
      }
    },
    // 提交成功后处理
    handleSubmitSuccess(resData, submitData = {}, recordLocalCount = true) {
      if (this.writeStatus === 2 && this.submitResult.id && this.submitResult.id === resData.id) return
      this.submitResult = resData
      this.writeStatus = 2
      // 删除临时缓存数据
      try {
        removeFormData(this.formKey)
      } catch (_) {
        /* a committed write remains successful */
      }
      // 如果开启了设备填写次数限制 则保存记录
      if (recordLocalCount) saveWriteCount(this.formKey)
    },
    async startAnotherSubmission() {
      try {
        resetCompletedSubmission(this.formKey, this.writeType === 1)
        resetCompletedPayment(this.formKey)
        this.paymentRecoveryReady = true
        this.submitFormData.originalData = null
        this.writeStatus = 1
        await this.queryProjectSetting()
        this.queryProjectSettingStatus()
      } catch (error) {
        this.$message.error(error.message)
      }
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
        const pending = { ...this.submitFormData }
        delete pending.writePassword
        saveTempFormData(pending, this.formKey)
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
        let submitRes = await publicCreateFormResultRequest({ ...tempData, writePassword: this.writePassword })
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
