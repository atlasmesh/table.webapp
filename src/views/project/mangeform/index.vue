<template>
  <div class="app-container">
    <div class="form-container">
      <div class="filter-view">
        <el-form ref="form" label-width="100px">
          <el-form-item label="项目更新时间">
            <el-row>
              <el-col :md="10" :sm="24" :span="10" :xs="24" class="mb5">
                <el-date-picker
                  v-model="queryParams.beginDateTime"
                  placeholder="选择开始时间"
                  style="width: 40%"
                  type="datetime"
                  value-format="yyyy-MM-dd HH:mm:ss"
                />
                至
                <el-date-picker
                  v-model="queryParams.endDateTime"
                  :default-time="'23:59:59'"
                  placeholder="选择结束时间"
                  style="width: 40%"
                  type="datetime"
                  value-format="yyyy-MM-dd HH:mm:ss"
                />
              </el-col>
              <el-col :md="14" :sm="24" :span="14" :xs="24">
                <el-input
                  v-model="queryParams.name"
                  class="project_my_input_search"
                  placeholder="请输入项目名称"
                  style="width: 78%"
                  type="text"
                />
                <el-button
                  class="ml-20"
                  icon="el-icon-search"
                  style="border-bottom-left-radius: 0; border-top-left-radius: 0"
                  type="primary"
                  @click="queryProjectPage"
                >
                  查询
                </el-button>
              </el-col>
            </el-row>
          </el-form-item>
          <el-row>
            <el-col :span="8">
              <el-form-item label="项目状态">
                <el-radio-group
                  v-model="queryParams.status"
                  size="small"
                  @change="
                    () => {
                      queryParams.current = 0
                      queryProjectPage()
                    }
                  "
                >
                  <el-radio-button v-for="status in projectStatusList" :key="status.code" :label="status.code">
                    {{ status.name }}
                  </el-radio-button>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="7">
              <el-form-item label="表单类型">
                <el-radio-group
                  v-model="queryParams.type"
                  size="small"
                  @change="
                    () => {
                      queryParams.current = 0
                      queryProjectPage()
                    }
                  "
                >
                  <el-radio-button v-for="status in projectTypeList" :key="status.code" :label="status.code">
                    {{ status.name }}
                  </el-radio-button>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item>
                <el-button-group>
                  <el-button
                    :type="dataShowType == 'card' ? 'primary' : 'default'"
                    size="mini"
                    @click="dataShowType = 'card'"
                  >
                    <font-icon class="fas fa-th-large" />
                  </el-button>
                  <el-button
                    :type="dataShowType == 'table' ? 'primary' : 'default'"
                    size="mini"
                    @click="dataShowType = 'table'"
                  >
                    <font-icon class="fas fa-th-list" />
                  </el-button>
                </el-button-group>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <form-card-list
        v-if="dataShowType == 'card'"
        v-loading="projectListLoading"
        :project-list.sync="projectList"
        @refresh="queryProjectPage"
      />
      <my-form-table v-if="dataShowType == 'table'" v-loading="projectListLoading" :project-list.sync="projectList" />
      <div class="project-page-view">
        <el-pagination
          v-if="total > 10"
          :current-page.sync="queryParams.current"
          :page-size.sync="queryParams.size"
          :total="total"
          background
          layout="total, prev, pager, next"
          @current-change="queryProjectPage"
        />
      </div>
    </div>
  </div>
</template>
<script>
import { pageMangeFormRequest } from '@/api/project/form'
import FormCardList from '../my/card'
import mixin from '../my/mixin'
import MyFormTable from '../my/table'

export default {
  name: 'MangeForm',
  components: {
    MyFormTable,
    FormCardList
  },
  mixins: [mixin],
  data() {
    return {
      createFormVisible: null,
      dataShowType: 'card',
      total: 0,
      queryParams: {
        current: 1,
        size: 12,
        name: '',
        beginDateTime: null,
        endDateTime: null,
        status: null
      },
      formData: {
        description: '',
        name: '未命名问卷'
      },
      projectList: [],
      projectListLoading: true,
      pageCurrent: '',
      requestLoading: {
        // 请求加载中状态
        pushFormData: false,
        pushFolderData: false
      }
    }
  },
  created() {
    this.queryParams.current = 1
    this.queryProjectPage()
  },
  methods: {
    queryProjectPage() {
      pageMangeFormRequest(this.queryParams).then((res) => {
        let { records, total, size } = res.data
        this.projectList = records
        this.total = total
        this.queryParams.size = size
        this.projectListLoading = false
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.app-container {
  width: 100%;
  height: 100%;
}

.form-container {
  width: 1280px;
  margin: 0 auto;
}

.project-page-view {
  margin-top: 30px;
  text-align: center;
}

.form-breadcrumb {
  margin: 10px 50px 10px 0px;
}

::v-deep .el-breadcrumb__inner {
  cursor: pointer !important;
}
</style>

<style lang="scss">
.project_my_input_search {
  width: auto;

  .el-input__inner {
    border-bottom-right-radius: 0px !important;
    border-top-right-radius: 0px !important;
  }
}
</style>
