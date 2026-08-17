<template>
  <el-col :span="item.config.span" :class="{ 'none-display': !getItemLabel }">
    <el-form-item :label-width="item.config.labelWidth ? `${item.config.labelWidth}px` : null" :prop="item.vModel">
      <template #label style="display: inline-block">
        <div v-html="getItemLabel" />
      </template>
      <!--特殊处理组件 二次包装的组件-->
      <template v-if="componentList.includes(item.typeId)">
        <component :is="getComponentName(item)" v-model="dataModel" :item="item" :models="models" />
      </template>
      <template v-else-if="['RADIO', 'CHECKBOX'].includes(item.typeId)">
        <component
          :is="getComponentName(item)"
          v-model="dataModel"
          :item="item"
          :models.sync="models"
          @other-input-change="otherInputChange"
        />
      </template>
      <!--  OCR组件-->
      <template v-else-if="['OCR'].includes(item.typeId)">
        <component
          :is="getComponentName(item)"
          v-model="dataModel"
          :item="item"
          :models="models"
          @ocr-success="
            (val) => {
              $emit('ocr-success', val)
            }
          "
        />
      </template>
      <!--       分页-->
      <template v-else-if="['PAGINATION'].includes(item.typeId)">
        <component
          :is="getComponentName(item)"
          v-bind="{ ...item }"
          @next="
            (page) => {
              $emit('next', page)
            }
          "
          @prev="
            (page) => {
              $emit('prev', page)
            }
          "
        />
      </template>
      <template v-else>
        <!--    其他无特殊处理组件-->
        <component :is="getComponentName(item)" :item="item" v-model="dataModel" v-bind="{ ...item }" />
      </template>
    </el-form-item>
  </el-col>
</template>

<script>
import '../../components/FormItem/autoRegister.js'
import { handleChangeLabel, isLabelTag } from './FormItemLabel'
import { isMobile } from '../../utils'

export default {
  name: 'GenerateFormItem',
  props: ['item', 'models', 'rules', 'index', 'seqNo'],
  data() {
    return {
      componentList: [
        'SELECT',
        'IMAGE_CAROUSEL',
        'IMAGE_UPLOAD',
        'UPLOAD',
        'CASCADER',
        'IMAGE_SELECT',
        'INPUT',
        'DATE',
        'SUB_FORM',
        'RATE',
        'SLIDER',
        'NUMBER',
        'FUNCTION_CALC'
      ],
      config: this.item.config,
      dataModel: this.models[this.item.vModel]
    }
  },
  computed: {
    getItemLabel() {
      if (!this.item.config.showLabel) {
        return ''
      }
      let seqNo = ''
      if (this.seqNo != null) {
        seqNo = `<span style="float: left;">${this.seqNo}：</span>`
      }
      let label = this.item.config.label
      let that = this
      // 存在动态引用其他字段
      if (this.item.config.label.includes('formvariable')) {
        const regex = /<formvariable[^>]*fieldid="([^"]*)"[^>]*>[^<]*<\/formvariable>/g
        label = label.replace(regex, function (match, fieldid) {
          if (!that.models || !that.models[fieldid]) return match
          if (isLabelTag(fieldid)) {
            return that.models[fieldid + 'label']
          }
          return that.models[fieldid]
        })
      }
      return seqNo + label
    }
  },
  watch: {
    dataModel: {
      deep: true,
      handler(val) {
        this.models[this.item.vModel] = val
        handleChangeLabel(this.models, this.item, val)
        this.$emit('update:models', {
          ...this.models,
          [this.item.vModel]: val
        })
        this.$emit('input-change', val, this.item.vModel, this.item)
      }
    },
    models: {
      deep: true,
      handler(val) {
        this.dataModel = val[this.item.vModel]
      }
    }
  },
  created() {},
  methods: {
    // RADIO CHECKBOX 其他输入框输入
    otherInputChange(value, item) {
      handleChangeLabel(this.models, item, value)
    },
    getComponentName(item) {
      // 是否是移动端环境
      if (isMobile() && item.config.mobileTag) {
        return item.config.mobileTag
      }
      return item.config.tag
    }
  }
}
</script>
<style lang="scss" scoped>
::v-deep .el-form-item__label {
  width: 100% !important;
}

::v-deep .el-form-item__label:before {
  vertical-align: top;
  margin-top: 0.15em;
  display: inline-block;
}

.el-form-item__label > div {
  display: inline-block;
  width: 95%;
}

//引用字段的值 不显示
::v-deep formvariable {
  display: none;
}

.none-display {
  ::v-deep .el-form-item__label {
    display: none !important;
  }
}
</style>
