<template>
  <div class="analysis">
    <el-alert v-if="loadError" :title="loadError" type="error" :closable="false" show-icon />
    <div v-if="list.length && list.length !== 0">
      <div v-for="(item, index) in list" :key="index">
        <div class="content">
          <div class="analysis-toolbar">
            <span class="analysis-title">{{ item.label }}（{{ item.type }}）</span>
            <div class="analysis-chart-selector">
              <span>图表类型：</span>
              <el-select v-model="item.chartType" placeholder="请选择">
                <el-option v-for="option in options" :key="option.value" :label="option.label" :value="option.value" />
              </el-select>
            </div>
          </div>
          <div class="analysis-content-grid">
            <section class="analysis-table-panel">
              <h3>占比情况</h3>
              <el-table :data="getTableData(item)" height="350" style="width: 100%">
                <el-table-column prop="fieldName" sortable label="选项名称" min-width="180" />
                <el-table-column prop="data" sortable label="选项总数" min-width="110" />
                <el-table-column prop="proportion" sortable label="占比情况" min-width="120" />
              </el-table>
            </section>
            <section class="analysis-chart-panel">
              <t-chart
                v-if="item.data.some((count) => count > 0)"
                class="analysis-chart"
                :option="getCharData(item)"
                :init-options="initOptions"
                theme="tduck-echarts-theme"
              />
              <el-empty v-else description="暂无统计数据" />
            </section>
          </div>
        </div>
        <el-divider />
      </div>
    </div>
    <el-empty v-else-if="!loadError" description="只有单选、多选、下拉框组件可以生成图表" />
  </div>
</template>

<script>
import TChart from '@/views/components/TChart'
import { getFormAnalysisRequest } from '@/api/project/report'
import { normalizeAnalysisItem, analysisTableRows } from './analysis-data'

export default {
  components: {
    TChart
  },
  data() {
    return {
      initOptions: {
        renderer: 'canvas'
      },
      list: [],
      loadError: '',
      options: [
        {
          value: 'pie',
          label: '饼图'
        },
        {
          value: 'bar',
          label: '柱状图'
        },
        {
          value: 'line',
          label: '折线图'
        }
      ]
    }
  },
  mounted() {
    this.getData()
  },
  methods: {
    async getData() {
      this.loadError = ''
      try {
        const res = await getFormAnalysisRequest({ formKey: this.$route.query.key })
        if (res.data != null && !Array.isArray(res.data)) throw new Error('Invalid analysis response')
        this.list = (res.data || []).filter((item) => item && typeof item === 'object').map(normalizeAnalysisItem)
      } catch (error) {
        this.list = []
        this.loadError = '统计数据加载失败，请刷新后重试'
        console.error('[analysis] loading failed', error)
      }
    },
    getCharData(data) {
      data = normalizeAnalysisItem(data)
      const config = {
        legend: {
          // Try 'horizontal'

          orient: 'horizontal',
          right: '5%', //left:"10%"  // // 组件离容器的距离
          top: 'auto'
        },
        toolbox: {
          show: true,
          showTitle: false, // 隐藏默认文字，否则两者位置会重叠
          feature: {
            saveAsImage: {
              show: true,
              title: '保存为图片'
            }
          },
          tooltip: {
            // 和 option.tooltip 的配置项相同
            show: true,
            formatter: function (param) {
              return '<div>' + param.title + '</div>' // 自定义的 DOM 结构
            },
            backgroundColor: '#FFF',
            textStyle: {
              fontSize: 12
            },
            extraCssText: 'box-shadow: 0 0 3px rgba(0, 0, 0, 0.3);' // 自定义的 CSS 样式
          }
        },
        tooltip: {
          trigger: 'axis',
          formatter: '{b} {c}'
        },
        grid: {
          top: '5%',
          left: '2%',
          right: '4%',
          bottom: '0%',
          containLabel: true
        },
        xAxis: [
          {
            splitLine: {
              show: false
            },
            axisLine: {
              show: false
            },
            type: 'category',
            axisTick: {
              show: false,
              alignWithLabel: true
            }
          }
        ],
        yAxis: [
          {
            type: 'value'
          }
        ],
        series: [
          {
            name: '数量',
            type: 'pie',
            radius: [30, 100], //圆心空隙
            center: ['50%', '50%'],
            barWidth: '25%',
            data: [],
            //重点
            label: {
              formatter: '{b} {c}  ({d}%)',
              fontWeight: 'normal',
              fontSize: 14
            }
          }
        ]
      }
      // 柱状 折现图
      if (['bar', 'line'].includes(data.chartType)) {
        config.tooltip.axisPointer = {
          type: 'line'
        }
        config.tooltip.trigger = 'axis'
        config.xAxis[0].data = data.fieldName
        config.series[0].data = data.data
        config.series[0].type = data.chartType
      } else {
        config.tooltip = {
          trigger: 'item'
        }
        config.series[0].data = []
        Object.keys(data.map).forEach((key) => {
          config.series[0].data.push({ name: key, value: data.map[key] })
        })
      }
      return config
    },
    getTableData(data) {
      return analysisTableRows(data)
    }
  }
}
</script>

<style lang="scss" scoped>
.analysis {
  width: 100%;

  .content {
    padding: 20px;
    width: 100%;
  }

  .analysis-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
  }

  .analysis-title {
    min-width: 0;
    overflow: hidden;
    font-size: 16px;
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .analysis-chart-selector {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
  }

  .analysis-content-grid {
    display: grid;
    grid-template-columns: minmax(420px, 1fr) minmax(360px, 1fr);
    gap: 24px;
    align-items: stretch;
  }

  .analysis-table-panel,
  .analysis-chart-panel {
    min-width: 0;
  }

  .analysis-table-panel h3 {
    margin: 0 0 10px;
    font-size: 14px;
    font-weight: 500;
  }

  .analysis-chart-panel {
    display: flex;
    align-items: center;
  }

  .analysis-chart {
    width: 100%;
  }
}

@media screen and (max-width: 1000px) {
  .analysis {
    .analysis-content-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
}

@media screen and (max-width: 767px) {
  .analysis {
    .content {
      padding: 12px 0;
    }

    .analysis-toolbar {
      align-items: stretch;
      flex-direction: column;
      gap: 10px;
    }

    .analysis-chart-selector,
    .analysis-chart-selector .el-select {
      width: 100%;
    }

    .analysis-chart-selector {
      align-items: flex-start;
      flex-direction: column;
      gap: 6px;
    }

    .analysis-content-grid {
      gap: 16px;
    }
  }
}
</style>
