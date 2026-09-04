<template>
  <div>
    <el-alert v-if="paymentMessage" :title="paymentMessage" type="info" :closable="false" />
    <el-dialog v-if="!isMobile" title="支付" :visible.sync="dialogVisible" width="30%">
      <div style="text-align: center">
        <div class="text-danger" style="font-size: 12px; margin-bottom: 10px">
          * 使用微信扫码支付，支付中不要关闭弹窗，支付完成之后自动提交
        </div>
        <div>{{ payParams.goodsDesc }}</div>
        <h2 class="text-danger">￥{{ payParams.totalPrice }}</h2>
        <static-qr-code v-if="payParams.codeUrl" :text="payParams.codeUrl" />
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">收起（订单仍有效）</el-button>
      </span>
    </el-dialog>
    <!-- 移动端/-->
    <van-popup v-if="isMobile" v-model="dialogVisible" round position="bottom" :style="{ height: '30%' }">
      <div style="margin: 20px">
        <div class="text-danger" style="font-size: 12px; margin-bottom: 10px">
          * 点击后跳转至微信支付页面，支付完成后回到页面并自动提交
        </div>
        <h2 class="text-center">
          {{ payParams.goodsDesc }}
        </h2>
      </div>
      <van-submit-bar :price="payParams.totalPrice * 100" button-text="去支付" @submit="jumpMWebPay" />
    </van-popup>
  </div>
</template>

<script>
import { isMobile } from '../../../formgen/src/utils'
import { createPayment, currentPayment, paymentStatus } from '@/api/project/payment'
import { serialPoll } from '@/utils/payment-session'
import { isWxEnv } from './wx'
import { Popup, SubmitBar } from 'vant'
import 'vant/lib/popup/style'
import 'vant/lib/submit-bar/style'
import 'vant/lib/dialog/style'
import { removeFormData, saveFormData } from '../../../formgen/src/utils/db'
import { getQueryString } from '../../../utils'
import loadWXJs from '@/utils/loadWxSdk'
import StaticQrCode from '@/components/StaticQrCode'

export default {
  name: 'GoodsPay',
  components: {
    StaticQrCode,
    [Popup.name]: Popup,
    [SubmitBar.name]: SubmitBar
  },
  data() {
    return {
      dialogVisible: false,
      randKey: '',
      payParams: {
        codeUrl: '',
        goodsDesc: '',
        totalPrice: '',
        mwebUrl: ''
      },
      isMobile: isMobile(),
      //交易id
      checkoutBusy: false,
      alive: true,
      recovered: false,
      paymentMessage: '',
      payStatusTimer: null,
      // 临时存储 做个标记
      tempFormModel: {},
      formKey: ''
    }
  },
  created() {
    this.formKey = this.$route.query.key || this.$route.params.key
    try {
      const order = currentPayment(this.formKey)
      if (order && !['COMPLETED', 'CLOSED'].includes(order.state)) {
        this.randKey = order.orderNo
        this.recovered = true
        this.openIntervalQueryPayStatus()
      }
    } catch (error) {
      this.$message.error(error.message)
    }
  },
  beforeDestroy() {
    this.alive = false
    if (this.payStatusTimer) this.payStatusTimer()
    document.removeEventListener('WeixinJSBridgeReady', this.onBridgeReady)
  },
  methods: {
    /**
     * 是否使用jsapi支付
     */
    wxJsApiPay() {
      // 非微信环境
      if (!isWxEnv()) {
        return
      }
      // 非小程序里面
      if (this.$parent.isMiniAppWebview) {
        return
      }
      // 判断是否在微信环境内
      let fields = this.$parent.$refs.bizProjectForm.formConf.fields
      if (fields) {
        let haveGoods = fields.filter((item) => item.vModel.indexOf('goods_select') > -1).length > 0
        if (haveGoods && !getQueryString('code')) {
          // location.href = this.$parent.wxAuthorizationUrl
        }
      }
    },
    openPay(submitFormData, formKey) {
      const goodsList = Object.keys(submitFormData.originalData || {})
        .filter(
          (key) =>
            key.includes('goods_select') &&
            Object.values(submitFormData.originalData[key] || {}).some((value) => Number(value) > 0)
        )
        .map((key) => ({ key, value: submitFormData.originalData[key] }))
      let pending
      try {
        pending = currentPayment(formKey)
      } catch (error) {
        this.$message.error(error.message)
        return true
      }
      if (!goodsList.length) {
        if (pending && pending.state !== 'CLOSED') {
          this.$message.warning('请先核对原支付订单')
          return true
        }
        return false
      }
      if (this.checkoutBusy) return true
      this.formKey = formKey
      this.tempFormModel = submitFormData.originalData
      this.checkoutBusy = true
      this.paymentMessage = '正在确认订单，请勿重复付款'
      createPayment({
        formKey,
        goodsList,
        extData: submitFormData,
        isMobile: this.isMobile,
        isMiniAppWebview: Boolean(this.$parent.isMiniAppWebview),
        openId: this.$parent.wxUserInfo ? this.$parent.wxUserInfo.openid : ''
      })
        .then((status) => {
          if (this.alive) {
            this.acceptStatus(status)
            if (status.state === 'READY') this.dialogVisible = true
          }
        })
        .catch((error) => {
          if (this.alive)
            this.$message.error(
              (error.response && error.response.data && error.response.data.msg) ||
                error.message ||
                '下单结果未确认，请勿重复付款'
            )
        })
        .finally(() => {
          this.checkoutBusy = false
          if (this.alive) this.openIntervalQueryPayStatus()
        })
      return true
    },
    acceptStatus(status) {
      if (!status) return false
      const previousState = this.payParams.state
      this.randKey = status.orderNo
      this.payParams = status
      this.paymentMessage =
        status.message ||
        {
          PAID_PENDING: '已付款，正在保存表单，请勿再次付款',
          CREATE_UNKNOWN: '下单结果待确认，请勿创建新订单',
          CREATING: '正在创建订单',
          CLOSED: '订单已关闭，可以重新提交'
        }[status.state] ||
        ''
      if (status.state === 'COMPLETED' && status.receipt && status.receipt.id) {
        this.dialogVisible = false
        try {
          removeFormData(this.formKey)
        } catch (_) {
          /* server receipt is authoritative */
        }
        this.$emit('paySuccess', status.receipt, this.recovered)
        return false
      }
      if (status.state !== 'READY') this.dialogVisible = false
      else if (previousState !== 'READY') this.dialogVisible = true
      return !['REQUIRES_ACTION', 'CLOSED', 'COMPLETED'].includes(status.state)
    },
    openIntervalQueryPayStatus() {
      if (this.payStatusTimer || !this.alive) return
      this.payStatusTimer = serialPoll(
        () => paymentStatus(this.formKey),
        (status) => {
          const keep = this.acceptStatus(status)
          if (!keep) this.payStatusTimer = null
          return keep
        }
      )
    },
    // 移动端支付
    jumpMWebPay() {
      if (this.payParams.state !== 'READY') return
      // 在微信小程序里面 回掉小程序发起支付
      if (this.$parent.isMiniAppWebview) {
        this.handleWxMiniAppPay()
        return
      }
      // 微信里面使用jsapi支付
      if (isWxEnv()) {
        this.handleJsApiPay()
        return
      }
      if (!this.payParams.mwebUrl) {
        return
      }
      // 其他浏览器使用H5支付
      saveFormData(this.tempFormModel, this.formKey)
      // 获取当前域名 去除?后面的参数
      let url = window.location.href.split('?')[0]
      let redirectUrl = `${url}?source=pay&randKey=${this.randKey}`
      window.location.href = this.payParams.mwebUrl + '&redirect_url=' + encodeURIComponent(redirectUrl)
    },
    handleWxMiniAppPay() {
      // 拉起小程序 把参数携带给他
      loadWXJs((wx) => {
        // 获取当前域名的全部参数json对象 然后encoding到url里面
        let payDataStr = encodeURIComponent(JSON.stringify(this.payParams))
        const url = `/pages/form/pay/index?payDataStr=${payDataStr}`
        wx.miniProgram.navigateTo({
          url: url
        })
      })
    },
    handleJsApiPay() {
      let that = this
      if (typeof WeixinJSBridge == 'undefined') {
        if (document.addEventListener) {
          document.addEventListener('WeixinJSBridgeReady', that.onBridgeReady, false)
        } else if (document.attachEvent) {
          document.attachEvent('WeixinJSBridgeReady', that.onBridgeReady)
          document.attachEvent('onWeixinJSBridgeReady', that.onBridgeReady)
        }
      } else {
        this.onBridgeReady()
      }
    },
    onBridgeReady() {
      let that = this
      // 调用获取支付签名接口
      let { appId, timeStamp, nonceStr, packageValue, signType, paySign } = this.payParams
      // eslint-disable-next-line no-undef
      WeixinJSBridge.invoke(
        'getBrandWCPayRequest',
        {
          appId, // 微信的appid
          timeStamp, //时间戳
          nonceStr, //随机串
          package: packageValue, // 订单号
          signType, //微信签名方式：
          paySign //微信签名
        },
        function (res) {
          if (res.err_msg == 'get_brand_wcpay_request:ok') {
            // 使用以上方式判断前端返回,微信团队郑重提示：
            //res.err_msg将在用户支付成功后返回ok，但并不保证它绝对可靠。
            that.openIntervalQueryPayStatus()
          }
        }
      )
    }
  }
}
</script>

<style scoped></style>
