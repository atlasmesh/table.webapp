import { getToken } from '@/utils/auth'
export default {
  data() {
    return {
      formKey: null
    }
  },
  computed: {
    getUploadHeader() {
      return {
        Authorization: 'Bearer ' + getToken()
      }
    },
    getUploadUrl() {
      return `${process.env.VUE_APP_API_ROOT}/user/file/upload`
    },
    getUserInfo() {
      return JSON.parse(this.$store.getters['user/userInfo'])
    }
  },
  created() {
    this.formKey =
      this.$route.query.key || this.$route.params.key || this.$route.query.formKey || this.$route.params.formKey || null
  },
  mounted() {},
  methods: {}
}
