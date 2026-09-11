export default {
  props: {
    //值
    value: {
      type: [Array, Object, String, Number, Boolean]
    },
    // 问题结构 非一定注入
    item: {
      type: Object,
      default: () => {}
    },
    // 考试
    examConfig: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      config: null,
      changeValue: this.value
    }
  },
  inject: {
    elForm: {
      default: ''
    },
    formRuntimeContext: {
      default: null
    }
  },
  computed: {
    disableStyle() {
      return this.disabledProp() ? 'pointer-events: none;opacity: 0.8;' : ''
    }
  },
  created() {
    if (this.item) {
      this.config = this.item.config
    }
  },
  watch: {
    changeValue(val) {
      this.$emit('input', val)
    },
    value(val) {
      this.changeValue = val
    }
  },
  mounted() {},
  methods: {
    resolveFormKey() {
      const contextKey =
        this.formRuntimeContext && typeof this.formRuntimeContext.getFormKey === 'function'
          ? this.formRuntimeContext.getFormKey()
          : ''
      const route = this.$route || {}
      const query = route.query || {}
      const params = route.params || {}
      return contextKey || (this.item || {}).formKey || this.$attrs.formKey || query.key || params.key || ''
    },
    resolveFormItemId() {
      const item = this.item || {}
      const config = item.config || {}
      return item.formItemId || item.vModel || config.formId || this.$attrs.formItemId || this.$attrs.dId || ''
    },
    getOptions() {
      return this.item.config.options
    },
    disabledProp() {
      // 修复不受 elForm 控制禁用
      return (this.item && this.item.disabled) || (this.elForm || {}).disabled
    }
  }
}
