<template>
  <div class="project-card-container">
    <div v-if="projectList.length" class="project-card-grid">
      <div v-for="p in projectList" :key="p.id" class="project-card-item">
        <!--    文件夹-->
        <el-card v-if="p.type == '3'" :key="p.id" :body-style="{ padding: '0px', position: 'static' }">
          <div class="body" @click="$emit('enterFolder', p)">
            <el-row align="middle" justify="center" type="flex">
              <el-col :span="24">
                <el-tooltip :content="p.textName" placement="top">
                  <span class="title">
                    {{ p.textName }}
                  </span>
                </el-tooltip>
              </el-col>
            </el-row>
            <img src="~@/assets/images/form/icon1.png" class="folder-img" />
          </div>
          <div class="btns">
            <el-button type="text" class="text" @click="$emit('renameFolder', p)"> 重命名 </el-button>
            <el-popconfirm title="确定删除该文件夹吗？" @confirm="deleteForm(p.formKey)">
              <el-button slot="reference" class="text" type="text"> 删除 </el-button>
            </el-popconfirm>
          </div>
        </el-card>
        <el-card v-else :key="p.id" :body-style="{ padding: '0px', position: 'static' }" class="move">
          <div class="body">
            <el-row align="middle" justify="center" type="flex">
              <el-col :span="20">
                <span class="title">
                  {{ p.textName }}
                </span>
              </el-col>

              <el-col :span="4">
                <span class="form-type" :style="{ backgroundColor: getType(p.type).color }">{{
                  getType(p.type).name
                }}</span>
              </el-col>
            </el-row>
            <div class="status">
              <span :style="getStatusColorStyle(p.status)" class="status-tag" />
              <span class="status-name" :style="{ color: getFormStatusName(p.status).color }">{{
                getFormStatusName(p.status).statusName
              }}</span>
            </div>
            <div class="card-time-div">
              <span class="card-time">创建时间：{{ p.createTime | formatDate }}</span>
            </div>
            <div v-if="p.createUserName" class="card-time-div">
              <span class="card-time">创建人：{{ p.createUserName }}</span>
            </div>
          </div>

          <div class="btns">
            <el-button type="text" @click="toProjectHandle(p, 'editor')"> 编辑 </el-button>
            <el-button type="text" @click="publishForm(p.formKey)"> 发布 </el-button>
            <el-button type="text" v-if="p.status == 2" @click.native="stopProject(p.formKey)"> 停止 </el-button>
            <el-button type="text" @click="toProjectHandle(p, 'data')"> 数据 </el-button>
            <el-button type="text" v-if="p.status != 2" class="delete-text" @click="deleteFrom(p.formKey)">
              删除
            </el-button>
            <el-button type="text" @click.native="toProjectHandle(p, 'statistics')"> 统计 </el-button>

            <el-button
              type="text"
              v-if="!type"
              @click.native="
                (e) => {
                  $emit('move', p)
                }
              "
            >
              移动
            </el-button>
            <el-button type="text" @click.native="handleCopyForm(p)"> 复制</el-button>
          </div>
        </el-card>
      </div>
    </div>
    <div v-if="projectList.length == 0">
      <el-empty slot="empty" description="暂无数据" />
    </div>
  </div>
</template>

<script>
import mixin from './mixin'
import draggable from 'vuedraggable'

export default {
  name: 'FormCardList',
  components: {
    draggable
  },
  mixins: [mixin],
  props: {
    projectList: {
      type: Array,
      default: () => {
        return []
      }
    },
    // 我的表单页还是协作页区分 默认为表单页 协作页某些内容不显示
    type: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      visible: false
    }
  },
  computed: {
    getStatusColorStyle() {
      return function (code) {
        let color = this.projectStatusList.find((item) => item.code == code).color
        return {
          backgroundColor: color,
          borderColor: color
        }
      }
    },
    getFormStatusName() {
      return function (code) {
        let name = this.projectStatusList.find((item) => item.code == code).name
        let statusColor = this.projectStatusList.find((item) => item.code == code).color
        return {
          statusName: name,
          color: statusColor
        }
      }
    }
  },
  methods: {
    deleteFrom(key) {
      this.$confirm('此操作将删除该文件, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          this.logicDeleteForm(key)
        })
        .catch(() => {})
    },
    endEvent(event) {
      console.log(event)
    }
  }
}
</script>

<style lang="scss" scoped>
.project-card-container {
  margin: 20px auto;

  .project-card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
    gap: 16px;
  }

  .el-card {
    display: flex;
    flex-direction: column;
    height: 100%;
    border-radius: 4px;
    position: relative;

    .body {
      padding: 10px;
      height: 150px;
      width: 100%;
      text-align: center;
    }
  }

  .project-card-item {
    min-width: 0;
    text-align: left;

    .form-type {
      color: white;
      font-size: 11px;
      padding: 3px 5px;
      border-radius: 5px;
    }

    .status {
      text-align: left;
    }

    .status-tag {
      display: inline-block;
      width: 7px;
      height: 7px;
      line-height: 20px;
      background-color: rgba(0, 110, 255, 100);
      text-align: center;
      border: 1px solid rgba(0, 110, 255, 100);
      border-radius: 20px;
      margin-bottom: 0px;
      margin-left: 10px;
    }

    .status-name {
      margin-left: 6px;
      font-size: 11px;
    }

    .title {
      color: rgb(68, 66, 66);
      font-size: 16px;
      text-align: left;
      font-weight: 500;
      margin-left: 10px;
      -webkit-box-orient: vertical;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      display: block;
      max-width: 100%;
      line-height: 27px;
      vertical-align: bottom;
    }

    .card-time-div {
      text-align: left;
      margin-top: 0px;
    }

    .card-time {
      color: rgba(144, 147, 153, 100);
      font-size: 12px;
      line-height: 20px;
      text-align: center;
      margin-left: 10px;
    }

    .time {
      color: rgba(144, 147, 153, 100);
      font-size: 12px;
      line-height: 20px;
      text-align: center;
      margin: 0;
    }

    img {
      width: 143px;
      height: 121px;
    }

    .folder-img {
      width: 60px;
      height: 59px;
      margin: 0 auto;
      display: inline-block;
    }

    .folder-img + .time {
      margin-top: 20px;
    }

    .btns {
      color: rgba(144, 147, 153, 100);
      position: static;
      width: 100%;
      margin-top: auto;
      padding: 6px 10px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0 10px;
      border-top: 1px solid #e7e7e7;
      text-align: center;
    }

    .btns .el-button + .el-button {
      margin-left: 0;
    }

    .el-button--text {
      font-weight: normal;
      color: #c0c4cc;
    }

    .el-button--text:hover {
      color: #409eff;
    }
  }
}

@media screen and (max-width: 767px) {
  .project-card-container {
    margin: 14px auto;

    .project-card-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 12px;
    }

    .project-card-item .body {
      height: auto;
      min-height: 132px;
    }
  }
}

::v-deep .el-card {
  border-radius: 10px !important;
}
</style>
