import Vue from 'vue'
import { Local } from '@/utils/storage'

const form = {
  namespaced: true,
  state: {
    // 表单基础对象
    formObjs: {},
    // 表单当前文件夹
    currentFormFolder: null,
    // 返回url地址 进入表单设计器模块 返回到不同页面
    backRoute: Local.get('backRoute')
  },
  mutations: {
    SET_FORM_OBJS: (state, formObjs) => {
      formObjs.forEach((item) => {
        Vue.set(state.formObjs, item.formKey, item)
      })
    },
    SET_CURRENT_FORM_FOLDER: (state, data) => {
      state.currentFormFolder = data
    },
    SET_BACK_ROUTE: (state, route) => {
      Local.set('backRoute', route)
      state.backRoute = route
    }
  },
  actions: {
    setCurrentFormFolder({ commit }, data) {
      commit('SET_CURRENT_FORM_FOLDER', data)
    },
    setBackRoute({ commit }, route) {
      commit('SET_BACK_ROUTE', route)
    }
  }
}

export default form
