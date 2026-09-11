import { getQueryString } from '../../../utils'
import { isWxEnv, onlyWxOpenHandle, setWxConfig } from '@/views/form/write/wx'
import { getAuthorizationUrl, getAuthorizationUserInfo, getWxSignature } from '@/api/project/wxmp'
import Cookies from 'js-cookie'

// 微信相关的混入
export default {
  data() {
    return {
      // 微信授权地址
      wxAuthorizationUrl: '',
      // 授权COde
      wxAuthorizationCode: '',
      // 微信用户信息
      wxUserInfo: {},
      // 微信签名
      wxSignature: {},
      // 小程序openId
      miniAppOpenId: '',
      // 处于小程序webview中
      isMiniAppWebview: false
    }
  },
  async created() {
    this.formKey = this.$route.query.key || this.$route.params.key
    // 获取Url中携带的openID 微信小程序才会携带
    this.miniAppOpenId = getQueryString('openId')
    // !! 把直变成布尔
    this.isMiniAppWebview = !!this.miniAppOpenId
    // 非小程序才执行
    if (!this.isMiniAppWebview) {
      // 微信授权重定向到该页 会携带code参数
      let wxCode = getQueryString('code')
      if (wxCode) {
        this.wxAuthorizationCode = wxCode
        try {
          await this.getWxAuthorizationUserInfo()
        } catch (_) {
          this.wxAuthorizationCode = ''
        }
      }
    } else {
      // 设置到表单基础数据中
      this.wxUserInfo = { openid: this.miniAppOpenId, type: 'miniapp' }
    }
  },
  methods: {
    // 设置微信的一些配置 比如分享
    handleSettingWxConfig(config) {
      // 非微信环境不加载微信相关 加快访问速度
      if (isWxEnv() && !this.isMiniAppWebview) {
        // 加载微信相关 获取签名
        getWxSignature({ url: window.location.href })
          .then((res) => {
            this.wxSignature = res.data || {}
            setWxConfig(this.wxSignature, config)
          })
          .catch(() => {})
      }
    },
    // 从cookie获取微信用户信息
    getCookieAuthorizationUserInfo() {
      // cookie缓存拿一次 没有的话调接口拿
      let wxUserInfo = Cookies.get('wxUserInfo')
      if (wxUserInfo) {
        try {
          wxUserInfo = JSON.parse(wxUserInfo)
          if (wxUserInfo && wxUserInfo.openid) this.wxUserInfo = wxUserInfo
        } catch (_) {
          Cookies.remove('wxUserInfo')
          wxUserInfo = null
        }
      }
      return wxUserInfo
    },
    // 获取微信授权信息
    getWxAuthorizationUserInfo() {
      // 根据code 获取用户授权信息
      let wxAuthorizationCode = this.wxAuthorizationCode
      return getAuthorizationUserInfo({
        code: wxAuthorizationCode
      }).then((res) => {
        if (res.data) {
          this.wxUserInfo = res.data
          Cookies.set('wxUserInfo', JSON.stringify(res.data))
        }
      })
    },
    // 获取授权跳转地址
    async getWxAuthorizationUrl(scope) {
      // 获取微信授权url地址
      const res = await getAuthorizationUrl({ url: window.location.href, scope: scope })
      return res.data
    },
    // 检查微信授权等填写
    checkWxWriteSetting(data) {
      // onlyWxWrite 仅在微信打开  recordWxUser记录微信授权信息
      const { onlyWxWrite, recordWxUser } = data || {}
      if (onlyWxWrite) {
        // 判断是否是微信环境下 如果不是微信环境 直接结束
        if (!isWxEnv()) {
          onlyWxOpenHandle()
        }
        // 是否需要记录微信授权信息 开启并且没有授权code 避免授权回来进入死循环 小程序的webview也别调了
        if (recordWxUser && !this.wxAuthorizationCode && !this.isMiniAppWebview) {
          if (Object.keys(this.wxUserInfo).length === 0) {
            // cookie获取微信用户信息
            const userInfo = this.getCookieAuthorizationUserInfo()
            if (!userInfo || !userInfo.headimgurl) {
              this.redirectToWxAuthorization('snsapi_userinfo')
            }
          }
        }
      } else {
        if (isWxEnv() && !this.wxAuthorizationCode && !this.isMiniAppWebview) {
          const userInfo = this.getCookieAuthorizationUserInfo()
          if (userInfo && userInfo.openid) {
            return
          }
          this.redirectToWxAuthorization('snsapi_base')
        }
      }
    },
    async redirectToWxAuthorization(scope) {
      try {
        const url = await this.getWxAuthorizationUrl(scope)
        if (url) location.href = url
      } catch (_) {
        // Authorization is optional unless the form settings require WeChat.
      }
    }
  }
}
