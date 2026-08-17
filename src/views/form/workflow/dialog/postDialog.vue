<template>
  <el-dialog :visible.sync="visibleDialog" append-to-body class="promoter_person" title="选择岗位" width="620px">
    <div class="person_body clear">
      <div class="person_tree float-left">
        <el-input
          v-model="searchVal"
          placeholder="搜索岗位"
          prefix-icon="el-icon-search"
          class="mb10"
          @input="getPostList(searchVal)"
        />
        <ul>
          <li v-for="(item, index) in posts" :key="index + 'p'" class="check_box">
            <a
              :title="item.roleName"
              :class="func.toggleClass(checkedPostList, item) && 'active'"
              @click="func.toChecked(checkedPostList, item)"
            >
              <i class="iconfont icon-yonghutouxiang" />
              {{ item.postName }}</a
            >
          </li>
        </ul>
      </div>
      <div class="has_selected float-left">
        <p class="clear">
          已选（{{ total }}）
          <a @click="delList">清空</a>
        </p>
        <ul>
          <li v-for="(item, index) in checkedPostList" :key="index + 'ps'">
            <i class="iconfont icon-yonghutouxiang" />
            <span>{{ item.postName }}</span>
            <i class="el-icon-close" @click="func.removeEle(checkedPostList, item)" />
          </li>
        </ul>
      </div>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="$emit('update:visible', false)">取 消</el-button>
      <el-button type="primary" @click="saveDialog">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import mixins from './mixins'

export default {
  mixins: [mixins],
  props: ['visible', 'data'],
  data() {
    return {
      checkedPostList: []
    }
  },
  computed: {
    total() {
      return this.checkedPostList.length
    }
  },
  watch: {
    visible(val) {
      this.visibleDialog = this.visible
      if (val) {
        this.getPostList()
        this.searchVal = ''
        this.checkedPostList = this.data.map(({ name, postCode, id }) => ({
          postName: name,
          postCode: postCode,
          id: id
        }))
      }
    },
    visibleDialog(val) {
      this.$emit('update:visible', val)
    }
  },
  methods: {
    saveDialog() {
      let checkedList = this.checkedPostList.map((item) => ({
        id: item.id,
        postCode: item.postCode,
        postName: item.postName
      }))
      this.$emit('change', checkedList)
    },
    delList() {
      this.checkedPostList = []
    }
  }
}
</script>

<style scoped>
@import './dialog.css';
</style>
