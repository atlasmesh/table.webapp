<template>
  <div class="reserve-box">
    <el-collapse v-model="activeName" :style="disableStyle" accordion>
      <el-collapse-item v-for="pro in reserveProjectList" :key="pro.id" :title="pro.name" :name="pro.id">
        <template slot="title">
          <div class="project-name">
            <i class="header-icon el-icon-date" />
            {{ pro.name }}
          </div>
        </template>
        <reserve-time-range
          v-model="dateValues[pro.id]"
          :chosen-day-of-week="pro.openWeekDays"
          :date-range="pro.reserveDateRangeType === 2 ? pro.reserveDateRange : []"
          :time-range-list="getFormatTimeRangeList(pro)"
          @changeDate="
            (date) => {
              changeDate(date, pro.id)
            }
          "
        />
        <el-alert
          v-if="dateValues[pro.id]"
          :title="`已选：${formatDate(pro.id)}`"
          type="success"
          @close="handleCancelSelect(pro.id)"
        />
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script>
import mixin from '../mixin'
import ReserveTimeRange from './ReserveTimeRange'
import { getRequest } from '../../../api/baseRequest'
import { remainingQuota } from '../../../utils/resource-quota'

export default {
  name: 'TReserveTimeRange',
  components: { ReserveTimeRange },
  mixins: [mixin],
  props: {
    reserveProjectList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      activeName: 1,
      dateValues: this.value || {},
      // 嵌套记录的时间段选择  结构为 {projectId: {'10:00-20:00', 1}}
      projectDateRangeCount: {}
    }
  },
  computed: {},
  watch: {
    dateValues(val) {
      this.$emit('input', val)
    },
    activeName(val) {
      // this.changeDate(formatDate(new Date()))
    }
  },
  methods: {
    handleCancelSelect(id) {
      this.dateValues[id] = null
    },
    getFormatTimeRangeList(pro) {
      return pro.timeRangeList.map((item) => {
        // 查询使用过的数量
        let count = 0
        if (this.projectDateRangeCount[pro.id] && this.projectDateRangeCount[pro.id][item.timeRange.join('-')]) {
          count = this.projectDateRangeCount[pro.id][item.timeRange.join('-')]
        }
        const remain = remainingQuota(item.value, count)
        return {
          text: item.timeRange.join('-'),
          status: remain !== null ? `余${remain}` : '充足',
          disabled: remain === 0
        }
      })
    },
    changeDate(date, projectId) {
      const formKey = this.resolveFormKey()
      const formItemId = this.resolveFormItemId()
      if (!formKey || !formItemId || !projectId || !date) return Promise.resolve()
      return getRequest('/form/ext/getReservationTimeRangeCount', {
        formKey,
        formItemId,
        projectId: projectId,
        date: date
      })
        .then((res) => {
          this.$set(this.projectDateRangeCount, projectId, res.data || {})
        })
        .catch(() => {
          this.$set(this.projectDateRangeCount, projectId, {})
        })
    },
    formatDate(id) {
      return this.dateValues[id]
    }
  }
}
</script>

<style lang="scss" scoped>
.reserve-box .project-name {
  padding-left: 20px;
  font-weight: bold;
}

.reserve-box .text {
  font-size: 0.6rem;
  margin-top: 0;
  font-weight: normal;
  color: var(--form-theme-color);
}

::v-deep.reserve-box .el-calendar-day {
  height: 60px !important;
  text-align: center !important;
}

::v-deep.reserve-box .el-calendar-table .is-selected .el-calendar-day:hover {
  background-color: var(--form-theme-color);
  color: #fff;
}

::v-deep.reserve-box .el-calendar-table td.is-selected {
  background-color: var(--form-theme-color);
  color: #fff;

  .text {
    color: #fff;
  }
}

@media screen and (max-width: 500px) {
  ::v-deep.reserve-box .el-calendar-day {
    height: 50px !important;
    padding: 0px !important;
    text-align: center !important;
  }
}
</style>
