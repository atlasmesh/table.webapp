<template>
  <el-select v-model="dataValue" v-bind="$attrs" @change="handleChange">
    <el-option v-for="option in options" :key="option.value" :label="option.label" :value="option.label" />
  </el-select>
</template>
<script>
import { execRemoteAPI } from '@/formgen/src/api/execRemoteAPI'
import _ from 'lodash'

export default {
  name: 'FormOptionSelect',
  props: {
    value: {
      type: String,
      default: ''
    },
    item: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      dataValue: this.value,
      options: []
    }
  },
  watch: {
    item: {
      deep: true,
      immediate: true,
      handler(val) {
        if (val && val.field) {
          this.getOptions(val.field.scheme)
        }
      }
    }
  },
  created() {},
  methods: {
    handleChange() {
      this.$emit('input', this.dataValue)
    },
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
      this.options = finalOptions
      return finalOptions
    }
  }
}
</script>
<style scoped lang="scss"></style>
