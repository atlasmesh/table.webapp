<template>
  <div class="app-container">
    <div class="form-container">
      <div class="filter-view">
        <el-form ref="form" class="project-filter-form mobile-stacked-form" label-width="100px">
          <el-form-item class="project-search-row" label="项目更新时间">
            <el-row :gutter="12">
              <el-col :span="10" :xs="24" :sm="24" :md="10" class="project-date-filter mb5">
                <el-date-picker
                  v-model="queryParams.beginDateTime"
                  class="project-date-input mobile-fluid-control"
                  placeholder="选择开始时间"
                  type="datetime"
                  value-format="yyyy-MM-dd HH:mm:ss"
                />
                <span class="project-date-separator">至</span>
                <el-date-picker
                  v-model="queryParams.endDateTime"
                  :default-time="'23:59:59'"
                  class="project-date-input mobile-fluid-control"
                  placeholder="选择结束时间"
                  type="datetime"
                  value-format="yyyy-MM-dd HH:mm:ss"
                />
              </el-col>
              <el-col :span="14" :xs="24" :sm="24" :md="14" class="project-name-filter">
                <el-input
                  v-model="queryParams.name"
                  placeholder="请输入项目名称"
                  class="project_my_input_search mobile-fluid-control"
                  type="text"
                />
                <el-button class="project-search-button" icon="el-icon-search" type="primary" @click="queryProjectPage">
                  查询
                </el-button>
              </el-col>
            </el-row>
          </el-form-item>
          <el-row class="project-filter-actions" :gutter="12">
            <el-col :span="5" :xs="24" :sm="12" class="project-create-actions">
              <el-button icon="el-icon-plus" type="primary" @click="createFormVisible = true"> 创建表单 </el-button>
              <el-button icon="el-icon-folder-add" @click="createFolderVisible = true"> 创建文件夹 </el-button>
            </el-col>
            <el-col :span="8" :xs="24" :sm="12" class="project-filter-group">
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
            <el-col :span="7" :xs="24" :sm="12" class="project-filter-group">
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
            <el-col :span="4" :xs="24" :sm="12" class="project-view-switch">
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
      <div class="form-breadcrumb">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item @click.native="getFolderForm(0)"> 我的表单 </el-breadcrumb-item>
          <el-breadcrumb-item v-for="b in breadcrumbList" :key="b.id">
            {{ b.name }}
          </el-breadcrumb-item>
        </el-breadcrumb>
      </div>
      <form-card-list
        v-if="dataShowType == 'card'"
        v-loading="projectListLoading"
        :project-list.sync="projectList"
        @enterFolder="handleEnterFolder"
        @move="handleOpenMoveFolderDialog"
        @refresh="queryProjectPage"
        @renameFolder="handleRenameFolderDialog"
      />
      <my-form-table
        v-if="dataShowType == 'table'"
        v-loading="projectListLoading"
        :project-list.sync="projectList"
        @enterFolder="handleEnterFolder"
        @move="handleOpenMoveFolderDialog"
        @refresh="queryProjectPage"
        @renameFolder="handleRenameFolderDialog"
      />
      <div class="project-page-view">
        <el-pagination
          v-if="total > 10"
          :current-page.sync="queryParams.current"
          :page-size.sync="queryParams.size"
          :pager-count="$store.getters['viewport/isMobile'] ? 5 : 7"
          :total="total"
          background
          layout="total, prev, pager, next"
          @current-change="queryProjectPage"
        />
      </div>
    </div>
    <el-dialog :visible.sync="createFormVisible" title="创建表单" width="30%">
      <el-form ref="createForm" :model="formData" label-width="100px">
        <el-form-item :rules="[{ required: true, message: '名称不能为空' }]" label="表单名称" prop="name">
          <el-input v-model="formData.name" autocomplete="off" />
        </el-form-item>
        <el-form-item :rules="[{ required: true, message: '类型不能为空' }]" label="表单类型" prop="type">
          <el-radio-group v-model="formData.type">
            <el-radio label="1"> 普通表单 </el-radio>
            <el-radio label="2"> 流程表单 </el-radio>
            <el-radio label="4"> 考试表单 </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="描述信息" prop="description">
          <el-input v-model="formData.description" :rows="5" autocomplete="off" type="textarea" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="createFormVisible = false">取 消</el-button>
        <el-button type="primary" :loading="requestLoading.pushFormData" @click="createFormHandle">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog :visible.sync="createFolderVisible" title="创建文件夹" width="30%">
      <el-form ref="createFolder" :model="folderData" label-width="100px">
        <el-form-item :rules="[{ required: true, message: '文件夹名称不能为空' }]" label="名称" prop="name">
          <el-input v-model="folderData.name" autocomplete="off" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="createFolderVisible = false">取 消</el-button>
        <el-button type="primary" :loading="requestLoading.pushFolderData" @click="createFormFolderHandle"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <el-dialog :visible.sync="folderTreeVisible" title="移动到文件夹" width="30%">
      <el-tree
        ref="folderTree"
        :data="folderTreeData"
        :props="folderTreeProps"
        check-strictly
        highlight-current
        node-key="id"
        show-checkbox
        default-expand-all
        @check-change="handleFolderTreeChange"
      >
        <span slot-scope="{ node }" class="custom-tree-node">
          <i class="iconfont icon-wenjianjia" />
          <span class="mp5">{{ node.label }}</span>
        </span>
      </el-tree>
      <span slot="footer" class="dialog-footer">
        <el-button @click="folderTreeVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleMoveFolder">确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog :visible.sync="renameFolderVisible" title="重命名文件夹" width="30%">
      <el-form ref="renameFolder" :model="folderData" label-width="100px">
        <el-form-item :rules="[{ required: true, message: '文件夹名称不能为空' }]" label="名称" prop="name">
          <el-input v-model="folderData.name" autocomplete="off" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="renameFolderVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleRenameFolder">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import { createFormRequest, getUserFormFolderTreeRequest, pageFormRequest, updateFormRequest } from '@/api/project/form'
import FormCardList from './card'
import mixin from './mixin'
import MyFormTable from './table'
import { jsonSimpleClone } from '../../../utils'
import _cloneDeep from 'lodash/cloneDeep'
import { formConf } from '@/formgen/src/components/GenerateForm/config'

export default {
  name: 'MyProject',
  components: {
    MyFormTable,
    FormCardList
  },
  mixins: [mixin],
  data() {
    return {
      createFolderVisible: null,
      createFormVisible: null,
      folderTreeVisible: null,
      renameFolderVisible: null,
      dataShowType: 'card',
      total: 0,
      queryParams: {
        current: 1,
        size: 12,
        name: '',
        createUserName: '',
        beginDateTime: null,
        endDateTime: null,
        status: null,
        folderId: 0
      },
      formData: {
        description: '',
        name: '未命名问卷'
        // type: "1"
        //<h3 style="text-align: center;" data-mce-style="text-align: center;">问卷名称</h3>
      },
      folderData: {
        name: '文件夹名称',
        type: 3,
        folder: true,
        formKey: '',
        folderId: 0
      },
      breadcrumbList: [],
      projectList: [],
      projectListLoading: true,
      // 文件夹
      folderTreeData: [],
      folderTreeProps: {
        children: 'children',
        label: 'name'
      },
      pageCurrent: '',
      requestLoading: {
        // 请求加载中状态
        pushFormData: false,
        pushFolderData: false
      }
    }
  },
  created() {
    // 上次进入的文件夹 避免进入编辑丢失
    let f = this.$store.getters.currentFormFolder
    if (f) {
      this.handleEnterFolder(f)
    } else {
      this.queryParams.current = 1
      this.queryProjectPage()
    }
  },
  methods: {
    createFormHandle() {
      this.$refs['createForm'].validate((valid) => {
        if (valid) {
          // 默认创建到当前打开文件夹
          this.formData.folderId = this.queryParams.folderId || 0
          this.requestLoading.pushFormData = true
          // 给默认输入的标题加粗
          createFormRequest({
            ...this.formData,
            name: `<h2 style='text-align: center;'>${this.formData.name}</h2>`,
            description: this.formData.description || formConf.description
          })
            .then((res) => {
              this.toProjectHandle(res.data, 'editor')
              this.requestLoading.pushFormData = false
            })
            .catch(() => {
              this.requestLoading.pushFormData = false
            })
        } else {
          return false
        }
      })
    },
    createFormFolderHandle() {
      this.$refs['createFolder'].validate((valid) => {
        if (valid) {
          this.folderData.type = 3
          this.folderData.folder = true
          this.requestLoading.pushFolderData = true
          createFormRequest(this.folderData)
            .then((res) => {
              this.requestLoading.pushFolderData = false
              this.msgSuccess('创建成功')
              this.queryProjectPage()
              this.createFolderVisible = null
            })
            .catch(() => {
              this.requestLoading.pushFolderData = false
              this.msgSuccess('创建失败，请稍后重试。')
            })
        } else {
          return false
        }
      })
    },
    queryProjectPage() {
      pageFormRequest(this.queryParams).then((res) => {
        let { records, total, size } = res.data
        this.projectList = records
        this.total = total
        this.queryParams.size = size
        this.projectListLoading = false
      })
    },
    handleOpenMoveFolderDialog(item) {
      this.folderTreeVisible = true
      this.folderData = item
      getUserFormFolderTreeRequest().then((res) => {
        this.folderTreeData = [{ id: 0, name: '根目录', children: res.data }]
      })
    },
    handleRenameFolderDialog(item) {
      this.renameFolderVisible = true
      this.folderData = jsonSimpleClone(item)
    },
    handleFolderTreeChange(data, checked, node) {
      if (checked) {
        this.$refs.folderTree.setCheckedNodes([data])
      }
    },
    handleMoveFolder() {
      if (!this.$refs.folderTree.getCheckedKeys().length > 0) {
        this.msgWarning('请选择文件夹')
        return
      }
      let folderId = this.$refs.folderTree.getCheckedKeys()[0]
      this.folderData.folderId = folderId
      updateFormRequest(this.folderData).then((res) => {
        this.msgSuccess('移动成功')
        this.folderTreeVisible = false
        this.queryProjectPage()
      })
    },
    /**
     * 重新命名文件夹
     */
    handleRenameFolder() {
      updateFormRequest(this.folderData).then((res) => {
        this.msgSuccess('修改成功')
        this.renameFolderVisible = null
        this.folderData = {}
        this.queryProjectPage()
      })
    },
    handleEnterFolder(f) {
      this.breadcrumbList.push(f)
      this.$store.dispatch('form/setCurrentFormFolder', f)
      this.pageCurrent = _cloneDeep(this.queryParams.current)
      this.getFolderForm(f.id)
    },
    /**
     * 查询文件夹下的表单
     * @param id
     */
    getFolderForm(id) {
      this.queryParams.folderId = id
      this.folderId = id
      if (id == 0) {
        this.breadcrumbList = []
      }
      this.queryParams.current = this.pageCurrent ? _cloneDeep(this.pageCurrent) : 1
      this.queryProjectPage()
    }
  }
}
</script>

<style lang="scss" scoped>
.app-container {
  //display: flex;
  width: 100%;
  height: 100%;
  //flex-direction: column;
  //align-items: center;
  //align-content: center;
}

.form-container {
  width: min(1280px, 100%);
  margin: 0 auto;
}

.project-date-filter,
.project-name-filter,
.project-create-actions {
  display: flex;
  align-items: center;
}

.project-date-input {
  width: calc(50% - 18px);
}

.project-date-separator {
  flex: 0 0 36px;
  text-align: center;
}

.project-name-filter .project_my_input_search {
  flex: 1 1 auto;
  width: auto;
}

.project-search-button {
  flex: 0 0 auto;
  margin-left: 0;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

.project-filter-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  row-gap: 12px;
}

.project-create-actions {
  gap: 10px;
}

.project-create-actions .el-button + .el-button {
  margin-left: 0;
}

.project-filter-group ::v-deep .el-form-item,
.project-view-switch ::v-deep .el-form-item {
  margin-bottom: 0;
}

@media screen and (max-width: 767px) {
  .filter-view {
    padding: 0;
  }

  .project-search-row {
    margin-bottom: 12px;
  }

  .project-search-row ::v-deep > .el-form-item__content > .el-row,
  .project-filter-actions {
    margin-right: 0 !important;
    margin-left: 0 !important;
  }

  .project-search-row ::v-deep > .el-form-item__content > .el-row > .el-col,
  .project-filter-actions > .el-col {
    padding-right: 0 !important;
    padding-left: 0 !important;
  }

  .project-date-filter,
  .project-name-filter,
  .project-create-actions {
    width: 100%;
  }

  .project-date-filter {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 24px minmax(0, 1fr);
  }

  .project-name-filter .project_my_input_search {
    flex: 1 1 0;
    width: 0 !important;
    min-width: 0;
  }

  .project-date-separator {
    min-width: 0;
    text-align: center;
  }

  .project-create-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .project-create-actions .el-button {
    width: 100%;
  }

  .project-filter-actions {
    align-items: stretch;
  }

  .project-filter-group ::v-deep .el-form-item,
  .project-view-switch ::v-deep .el-form-item {
    margin-bottom: 0;
  }

  .project-filter-group ::v-deep .el-radio-group {
    display: flex;
    width: 100%;
    overflow-x: auto;
    padding-bottom: 2px;
  }

  .project-filter-group ::v-deep .el-radio-button {
    flex: 1 0 auto;
  }

  .project-view-switch ::v-deep .el-form-item__content {
    display: flex;
    justify-content: flex-end;
  }

  .form-breadcrumb {
    margin: 14px 0;
  }

  .project-page-view {
    margin-top: 16px;
  }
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
