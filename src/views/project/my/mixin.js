import { copyFormRequest, deleteFormRequest, stopFormRequest } from '@/api/project/form'
import { logicDeleteFormRequest } from '../../../api/project/form'
import dayjs from 'dayjs'
import { publishFormRequest } from '@/api/project/publish'

export default {
  props: {
    linkUrl: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      folderId: 0,
      projectStatusList: [
        { code: '', name: '全部', color: '#006EFF' },
        { code: 1, name: '未公开发布', color: '#909399' },
        { code: 2, name: '收集中', color: '#409EFF' },
        { code: 3, name: '已停止', color: '#F56C6C' }
      ],
      projectTypeList: [
        { code: '', name: '全部', color: '#006EFF' },
        { code: 1, name: '表单', color: '#5190DE' },
        { code: 2, name: '流程', color: '#FF770F' },
        { code: 4, name: '考试', color: '#59C075' }
      ]
    }
  },
  filters: {
    formatDate(time) {
      return dayjs(time).format('YYYY/MM/DD')
    }
  },
  computed: {},
  methods: {
    getType(key) {
      const item = this.projectTypeList.find((e) => e.code === key)
      return item ? item : { name: '', color: '' }
    },
    logicDeleteForm(key) {
      logicDeleteFormRequest({ formKey: key }).then((res) => {
        if (res.data) {
          this.msgSuccess('刪除成功')
          this.$emit('refresh')
        }
      })
    },
    handleOpen() {
      window.open(this.linkUrl, '_blank')
    },
    publishForm(key) {
      publishFormRequest({ formKey: key }).then(() => {
        this.msgSuccess('发布成功')
        this.$emit('refresh')
      })
      this.$router.push({ path: `/project/form/publish`, query: { key: key } })
    },
    deleteForm(key) {
      deleteFormRequest({ formKey: key }).then((res) => {
        if (res.data) {
          this.msgSuccess('刪除成功')
          this.$emit('refresh')
        }
      })
    },
    stopProject(key) {
      stopFormRequest({ formKey: key }).then((res) => {
        if (res.data) {
          this.msgSuccess('停止成功')
          this.$emit('refresh')
        }
      })
    },
    toProjectHandle(form, type) {
      this.$store.dispatch('form/setBackRoute', this.$route.path)
      this.$router.push({ path: `/project/form/${type}`, query: { key: form.formKey, active: type, type: form.type } })
    },
    handleCopyForm(form) {
      this.$confirm('是否确认复制?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          copyFormRequest(form).then((res) => {
            if (res.data) {
              this.msgSuccess('复制成功')
              this.toProjectHandle(res.data, 'editor')
            }
          })
        })
        .catch(() => {})
    }
  }
}
