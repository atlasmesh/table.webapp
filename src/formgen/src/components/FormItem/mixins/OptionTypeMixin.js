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
      const config = item.config
      // 数据为从接口获取
      let finalOptions = item.config.options
      if (config.optionsType && config.optionsType === 1) {
        execRemoteAPI.get(config.dynamicOptions.url).then((res) => {
          const options = _.get(res.data, config.dynamicOptions.dataPath)
          if (options && _.isArray(options)) {
            const dyOptions = options.map((op) => ({
              value: _.get(op, config.dynamicOptions.valueField),
              label: _.get(op, config.dynamicOptions.labelField)
            }))
            finalOptions = dyOptions
          }
        })
      }
      // 从字典获取
      if (config.optionsType && config.optionsType === 2) {
        let dictRes = await execRemoteAPI.get(`/system/dict/data/type/${config.dictOptionType}`)
        finalOptions = dictRes.data.data.map((op) => ({
          value: op.dictValue,
          label: op.dictLabel
        }))
      }
      console.log(finalOptions)
      return finalOptions
    }
  }
}
