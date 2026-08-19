<template>
  <div>
    <div v-if="defaultTip">
      <div v-if="settingConfig.submitShowType === 2" v-html="settingConfig.submitShowCustomPageContent" />
      <el-result v-else icon="success" title="提交成功" />
    </div>
    <div v-else>
      <el-result :sub-title="tipTile" icon="success" />
    </div>
    <div v-if="resultData.randomNumberText">
      {{ resultData.randomNumberText }}
      <el-button
        v-clipboard:copy="resultData.randomNumberText"
        v-clipboard:error="handleCopyError"
        v-clipboard:success="handleCopySuccess"
        class="pl10"
        type="text"
      >
        复制
      </el-button>
    </div>
    <!-- 考试分数-->
    <div v-if="resultData.examScoreText">
      {{ resultData.examScoreText }}
    </div>
    <!--    核销码-->
    <div v-if="resultData.confirmationCodeInfo">
      <div v-html="resultData.confirmationCodeInfo.descText"></div>
      <div v-if="resultData.confirmationCodeInfo.type === 'QR_CODE'" class="mt10 flex-center">
        <!--      二维码吗-->
        <static-qr-code :margin="0" :size="150" :text="getCodeJson(resultData.confirmationCodeInfo.code)" />
      </div>
      <svg v-else id="barcode"></svg>
      <div
        v-clipboard:copy="resultData.confirmationCodeInfo.code"
        v-clipboard:error="handleCopyError"
        v-clipboard:success="handleCopySuccess"
        class="text-center mt10"
      >
        {{ resultData.confirmationCodeInfo.code }}
      </div>
    </div>
  </div>
</template>
<script>
import { jumpUrl, logicJumpResult } from '@/views/form/write/SubmitJump'
import JsBarcode from 'jsbarcode'
import StaticQrCode from '@/components/StaticQrCode'

export default {
  name: 'SubmitResult',
  components: {
    StaticQrCode
  },
  props: {
    // 返回的数据
    resultData: {
      type: Object,
      default: () => {}
    },
    // 表单key
    formKey: {
      type: String,
      default: ''
    },
    // 表单设置
    settingConfig: {
      type: Object,
      default: () => {}
    },
    // 提交数据
    formData: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      defaultTip: true,
      tipTile: '提交成功'
    }
  },
  created() {
    // 有动态逻辑设置的话先执行那个
    if (this.settingConfig.commitJumpLogicList) {
      let jumpResult = logicJumpResult(this.settingConfig.commitJumpLogicList, this.formData)
      if (jumpResult && Object.keys(jumpResult).length > 0) {
        // 文字提示
        if (jumpResult.promptJumpType === 'prompt') {
          this.tipTile = jumpResult.promptJumpContent
          this.defaultTip = false
        } else {
          jumpUrl(jumpResult.promptJumpContent, '')
        }
      }
    }
    if (this.settingConfig.submitJump) {
      jumpUrl(this.settingConfig.submitJumpUrl, this.resultData.id)
    }
    this.$nextTick(() => {
      if (
        this.resultData &&
        this.resultData.confirmationCodeInfo &&
        this.resultData.confirmationCodeInfo.type === 'BAR_CODE'
      ) {
        JsBarcode('#barcode', this.getCodeJson(this.resultData.confirmationCodeInfo.code), {
          height: 70,
          width: 1,
          fontSize: 14,
          format: 'CODE128', // 选择要使用的条形码类型
          text: this.getCodeJson(this.resultData.confirmationCodeInfo.code),
          displayValue: false, // 是否在条形码下方显示文字
          textPosition: 'bottom' // 设置文本的垂直位置
        })
      }
    })
  },
  methods: {
    getCodeJson(code) {
      return `${this.formKey},${code}`
    },
    handleCopyError() {
      this.msgError('复制失败')
    },
    handleCopySuccess() {
      this.msgSuccess('复制成功')
    }
  }
}
</script>

<style lang="scss" scoped></style>
