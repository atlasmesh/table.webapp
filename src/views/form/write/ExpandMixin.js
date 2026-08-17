import { getQueryString } from '../../../utils'

export default {
  data() {
    return {
      // 扩展字段 记录数据来源
      extValue: null
    }
  },
  created() {
    this.extValue = decodeURI(getQueryString('ext'))
    this.submitFormData.extValue = this.extValue
  }
}
