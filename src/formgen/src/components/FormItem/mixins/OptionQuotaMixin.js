import { getRequest } from '../../../api/baseRequest'
import { remainingQuota, isQuotaEmpty } from '../../../utils/resource-quota'

export default {
  props: {},
  data() {
    return {
      // 使用名额 key 为选项的value 值是为使用了的名额
      usedQuotaMap: {},
      quotaLoadError: false
    }
  },
  watch: {},
  created() {
    // 查询投票详情 设计模式下不查询
    if (this.$attrs.mode === 'design') return
    // 设置了名额的选项
    const arr = this.item.config.options.filter((e) => {
      return typeof e.quotaSetting === 'number'
    })
    if (arr.length) {
      this.getOptionUsedQuota()
    }
  },
  methods: {
    getOptionUsedQuota() {
      const formItemId = this.item.formItemId || this.item.vModel || this.item.config.formId
      if (!formItemId) return Promise.resolve()
      return getRequest('/form/ext/getOptionUsedQuota', {
        formKey: this.$route.params.key || this.$route.query.key,
        formItemId
      })
        .then((res) => {
          this.usedQuotaMap = res.data || {}
          this.quotaLoadError = false
        })
        .catch(() => {
          this.quotaLoadError = true
          this.$message.error('名额加载失败，请刷新后重试')
        })
    }, // 获取剩余名额
    getSurplusQuota(option) {
      return remainingQuota(option.quotaSetting, this.usedQuotaMap[option.value])
    },
    isQuotaEmpty(option) {
      return (
        (this.quotaLoadError && typeof option.quotaSetting === 'number') ||
        isQuotaEmpty(option.quotaSetting, this.usedQuotaMap[option.value])
      )
    }, // 是否显示名额
    isHideQuota(option) {
      return this.item.config.hideQuota && this.isQuotaEmpty(option)
    },
    // 显示名额
    showQuota(option) {
      return !this.item.config.hideChoiceWhenQuotaEmpty && typeof option.quotaSetting === 'number'
    }
  }
}
