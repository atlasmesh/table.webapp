<template>
  <div class="echarts" />
</template>

<script>
import * as echarts from 'echarts'
import theme from './theme/tduck-echarts-theme.json'
import debounce from 'lodash/debounce'
import { addListener, removeListener } from 'resize-detector'

const INIT_TRIGGERS = ['theme', 'initOptions', 'autoResize']
const REWATCH_TRIGGERS = ['manualUpdate', 'watchShallow']
const DEFAULT_THEME_NAME = 'tduck-echarts-theme'

echarts.registerTheme(DEFAULT_THEME_NAME, theme)

export default {
  props: {
    option: {
      type: Object,
      default: () => ({})
    },
    theme: {
      type: [String, Object],
      default: DEFAULT_THEME_NAME
    },
    initOptions: {
      type: Object,
      default: () => ({})
    },
    group: {
      type: String,
      default: ''
    },
    autoResize: {
      type: Boolean,
      default: true
    },
    watchShallow: {
      type: Boolean,
      default: false
    },
    manualUpdate: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      lastArea: 0
    }
  },
  watch: {
    group(group) {
      if (this.chart) this.chart.group = group
    }
  },
  created() {
    this.initOptionsWatcher()
    INIT_TRIGGERS.forEach((prop) => {
      this.$watch(
        prop,
        () => {
          this.refresh()
        },
        { deep: true }
      )
    })
    REWATCH_TRIGGERS.forEach((prop) => {
      this.$watch(prop, () => {
        this.initOptionsWatcher()
        this.refresh()
      })
    })
  },
  mounted() {
    this.bindResizeObserver()
    this.scheduleInit()
  },
  activated() {
    this.scheduleInit()
    this.$nextTick(() => this.resize())
  },
  beforeDestroy() {
    this.destroy()
  },
  methods: {
    mergeOptions(option, notMerge, lazyUpdate) {
      if (this.manualUpdate) {
        this.manualOptions = option
      }
      this.__pendingOption = option
      if (!this.chart) return this.scheduleInit()
      return this.chart.setOption(option || {}, notMerge, lazyUpdate)
    },
    appendData(params) {
      this.delegateMethod('appendData', params)
    },
    resize(option) {
      if (!this.chart) return this.scheduleInit()
      if (!this.isMeasurable()) return undefined
      this.chart.resize(option)
      this.lastArea = this.getArea()
    },
    dispatchAction(payload) {
      this.delegateMethod('dispatchAction', payload)
    },
    convertToPixel(finder, value) {
      return this.delegateMethod('convertToPixel', finder, value)
    },
    convertFromPixel(finder, value) {
      return this.delegateMethod('convertFromPixel', finder, value)
    },
    containPixel(finder, value) {
      return this.delegateMethod('containPixel', finder, value)
    },
    showLoading(type, option) {
      this.delegateMethod('showLoading', type, option)
    },
    hideLoading() {
      this.delegateMethod('hideLoading')
    },
    getDataURL(option) {
      return this.delegateMethod('getDataURL', option)
    },
    getConnectedDataURL(option) {
      return this.delegateMethod('getConnectedDataURL', option)
    },
    clear() {
      this.delegateMethod('clear')
    },
    dispose() {
      this.disposeChart()
    },
    delegateMethod(name, ...args) {
      if (!this.chart) {
        this.scheduleInit()
        return undefined
      }
      return this.chart[name](...args)
    },
    delegateGet(methodName) {
      if (!this.chart) {
        this.scheduleInit()
        return undefined
      }
      return this.chart[methodName]()
    },
    getArea() {
      if (!this.$el) return 0
      return this.$el.clientWidth * this.$el.clientHeight
    },
    isMeasurable() {
      return !!(this.$el && this.$el.isConnected && this.$el.clientWidth > 0 && this.$el.clientHeight > 0)
    },
    scheduleInit(option) {
      if (option !== undefined) this.__pendingOption = option
      if (!this.$el || this.chart || this.__initFrame || this._isDestroyed) return undefined
      this.$nextTick(() => {
        if (this.chart || this.__initFrame || this._isDestroyed) return
        this.__initFrame = requestAnimationFrame(() => {
          this.__initFrame = null
          if (this.isMeasurable()) this.init()
        })
      })
      return undefined
    },
    cancelScheduledInit() {
      if (!this.__initFrame) return
      cancelAnimationFrame(this.__initFrame)
      this.__initFrame = null
    },
    bindResizeObserver() {
      if (!this.autoResize || this.__resizeHandler) return
      this.__resizeHandler = debounce(() => {
        const area = this.getArea()
        if (area <= 0) return
        if (!this.chart) {
          this.scheduleInit()
          return
        }
        if (area !== this.lastArea) this.resize()
      }, 100)
      if (typeof ResizeObserver !== 'undefined') {
        this.__resizeObserver = new ResizeObserver(this.__resizeHandler)
        this.__resizeObserver.observe(this.$el)
      } else {
        addListener(this.$el, this.__resizeHandler)
        this.__usesResizeDetector = true
      }
    },
    unbindResizeObserver() {
      if (this.__resizeObserver) {
        this.__resizeObserver.disconnect()
        this.__resizeObserver = null
      }
      if (this.__usesResizeDetector && this.__resizeHandler) {
        removeListener(this.$el, this.__resizeHandler)
        this.__usesResizeDetector = false
      }
      if (this.__resizeHandler) {
        this.__resizeHandler.cancel()
        this.__resizeHandler = null
      }
    },
    init(option) {
      if (this.chart) return this.chart
      const resolvedOption = option || this.__pendingOption || this.manualOptions || this.option || {}
      if (!this.isMeasurable()) {
        this.__pendingOption = resolvedOption
        this.scheduleInit()
        return null
      }
      const chart = echarts.init(this.$el, this.theme || DEFAULT_THEME_NAME, this.initOptions)
      this.chart = chart
      if (this.group) {
        chart.group = this.group
      }
      chart.setOption(resolvedOption, true)
      this.__pendingOption = null
      Object.keys(this.$listeners).forEach((event) => {
        const handler = this.$listeners[event]
        if (event.indexOf('zr:') === 0) {
          chart.getZr().on(event.slice(3), handler)
        } else {
          chart.on(event, handler)
        }
      })
      this.lastArea = this.getArea()
      if (!this.__accessorsDefined) {
        Object.defineProperties(this, {
          width: {
            configurable: true,
            get: () => {
              return this.delegateGet('getWidth')
            }
          },
          height: {
            configurable: true,
            get: () => {
              return this.delegateGet('getHeight')
            }
          },
          isDisposed: {
            configurable: true,
            get: () => {
              return !!this.delegateGet('isDisposed')
            }
          },
          computedOptions: {
            configurable: true,
            get: () => {
              return this.delegateGet('getOption')
            }
          }
        })
      }
      this.__accessorsDefined = true
      return chart
    },
    initOptionsWatcher() {
      if (this.__unwatchOptions) {
        this.__unwatchOptions()
        this.__unwatchOptions = null
      }
      if (!this.manualUpdate) {
        this.__unwatchOptions = this.$watch(
          'option',
          (val, oldVal) => {
            this.__pendingOption = val || {}
            if (!this.chart) return this.scheduleInit()
            this.chart.setOption(val || {}, val !== oldVal)
          },
          { deep: !this.watchShallow }
        )
      }
    },
    destroy() {
      this.cancelScheduledInit()
      this.unbindResizeObserver()
      this.disposeChart()
    },
    disposeChart() {
      if (!this.chart) return
      const chart = this.chart
      this.chart = null
      if (!chart.isDisposed()) chart.dispose()
    },
    refresh() {
      this.cancelScheduledInit()
      this.unbindResizeObserver()
      this.disposeChart()
      this.bindResizeObserver()
      this.scheduleInit()
    }
  },
  connect(group) {
    if (typeof group !== 'string') {
      group = group.map((chart) => chart.chart)
    }
    echarts.connect(group)
  },
  disconnect(group) {
    echarts.disConnect(group)
  },
  getMap(mapName) {
    return echarts.getMap(mapName)
  },
  registerMap(mapName, geoJSON, specialAreas) {
    echarts.registerMap(mapName, geoJSON, specialAreas)
  },
  graphic: echarts.graphic
}
</script>
<style>
.echarts {
  width: 100%;
  min-width: 0;
  height: 400px;
}
</style>
