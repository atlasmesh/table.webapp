<template>
  <div class="app-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="待填写" name="todo">
        <todo-form />
      </el-tab-pane>
      <el-tab-pane label="已填写" name="finish">
        <finish-form />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import TodoForm from '@/views/project/todo/todo.vue'
import FinishForm from '@/views/project/todo/finish.vue'

export default {
  name: 'TodoIndex',
  components: { TodoForm, FinishForm },
  data() {
    return {
      activeName: 'todo'
    }
  },
  methods: {
    handleClick(tab, event) {
      console.log(tab, event)
    }
  }
}
</script>
