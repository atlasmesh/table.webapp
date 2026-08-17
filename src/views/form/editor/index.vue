<template>
  <FormDesign />
</template>
<script>
import FormDesign from '@/formgen/src/components/FormDesign'
import mixin from '../TduckFormMixin.js'

export default {
  name: 'FormEditor',
  components: {
    FormDesign
  },
  mixins: [mixin],
  data() {
    return {}
  },
  computed: {},
  methods: {}
}
</script>

<style lang="scss"></style>
