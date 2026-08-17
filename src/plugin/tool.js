import Vue from 'vue'
import request from '../api'
import dayjs from 'dayjs'
import store from '../store'
import Cookies from 'js-cookie'
import meta from 'vue-meta'

Vue.prototype.$api = request
Vue.prototype.$dayjs = dayjs
Vue.prototype.$store = store
Vue.prototype.$cookies = Cookies
Vue.use(meta)
