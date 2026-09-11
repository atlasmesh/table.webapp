import { postRequest } from '../../../api/baseRequest'

export default {
  props: {
    value: null
  },
  data() {
    return {
      phoneValidateCodeBtnText: '验证码',
      phoneValidateCodeBtn: false,
      validatePending: false,
      countdownTimer: null,
      open: false,
      inputValue: null,
      codeIsTrue: false,
      phoneValidateForm: {
        phoneNumber: '',
        code: ''
      }
    }
  },
  beforeDestroy() {
    this.clearCountdown()
  },
  methods: {
    getCurrentFormKey() {
      const route = this.$route || {}
      return (route.query || {}).key || (route.params || {}).key || ''
    },
    showRequestError(error, fallback) {
      const message = error && error.response && error.response.data && error.response.data.msg
      this.$message.error(message || fallback)
    },
    clearCountdown() {
      if (this.countdownTimer) clearInterval(this.countdownTimer)
      this.countdownTimer = null
    },
    validateCodeHandle() {
      const { code } = this.phoneValidateForm
      if (code) {
        this.$refs.form.validate((valid) => {
          if (valid) {
            // 调接口 验证成功
            if (this.validatePending) return
            this.validatePending = true
            const formKey = this.getCurrentFormKey()
            postRequest(`/form/common/phone/code/check?formKey=${encodeURIComponent(formKey)}`, this.phoneValidateForm)
              .then(({ data }) => {
                this.open = false
                this.$emit('input', data)
                this.codeIsTrue = true
              })
              .catch((error) => this.showRequestError(error, '验证码校验失败，请重试'))
              .finally(() => {
                this.validatePending = false
              })
          } else {
            valid = false
          }
          return valid
        })
      }
    },
    handleReSend() {
      this.phoneValidateForm.phoneNumber = ''
      this.phoneValidateForm.code = ''
      this.$emit('input', this.phoneValidateForm.phoneNumber)
      this.codeIsTrue = false
    },
    sendValidateMsgHandle() {
      //手机号正则
      let mPattern = /^(?:0|86|\+86)?1[3456789]\d{9}$/
      if (mPattern.test(this.phoneValidateForm.phoneNumber)) {
        this.phoneValidateForm.code = ''
        this.$refs.form.validateField('phoneNumber', (err) => {
          if (!err) {
            this.open = true
            this.phoneValidateCodeBtn = true
            const formKey = this.getCurrentFormKey()
            if (!formKey) return
            postRequest('/form/common/phone/code', {
              phoneNumber: this.phoneValidateForm.phoneNumber,
              formKey
            })
              .then(() => {
                //this.msgSuccess('验证码发送成功，5分钟内有效')
                let count = 60
                this.clearCountdown()
                this.countdownTimer = setInterval(() => {
                  count--
                  this.phoneValidateCodeBtnText = `${count}s`
                  if (count === 0) {
                    this.phoneValidateCodeBtnText = '验证码'
                    this.phoneValidateCodeBtn = false
                    this.clearCountdown()
                  }
                }, 1000)
              })
              .catch((error) => {
                this.open = false
                this.phoneValidateCodeBtn = false
                this.showRequestError(error, '验证码发送失败，请重试')
              })
          }
        })
      }
    }
  }
}
