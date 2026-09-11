import { execRemoteAPI } from '@/formgen/src/api/execRemoteAPI'
import _ from 'lodash'

export default {
  props: {},
  data() {
    return {}
  },
  watch: {},
  created() {},
  methods: {
    async getOptions(item) {
      const config = (item && item.config) || {}
      // 数据为从接口获取
      let finalOptions = Array.isArray(config.options) ? config.options : []
      try {
        if (config.optionsType === 1 && config.dynamicOptions && config.dynamicOptions.url) {
          const res = await execRemoteAPI.get(config.dynamicOptions.url)
          const options = _.get(res.data, config.dynamicOptions.dataPath)
          if (_.isArray(options)) {
            finalOptions = options.map((op) => ({
              value: _.get(op, config.dynamicOptions.valueField),
              label: _.get(op, config.dynamicOptions.labelField)
            }))
          }
        }
        // 从字典获取
        if (config.optionsType === 2 && config.dictOptionType) {
          const dictRes = await execRemoteAPI.get(`/system/dict/data/type/${config.dictOptionType}`)
          const values = _.get(dictRes, 'data.data', [])
          if (_.isArray(values)) {
            finalOptions = values.map((op) => ({
              value: op.dictValue,
              label: op.dictLabel
            }))
          }
        }
      } catch (_) {
        // Keep the configured static options when a dynamic source is unavailable.
      }
      return finalOptions
    }
  }
}
