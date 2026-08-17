<template>
  <tinymce :inline="true" :value="val" />
</template>
<script>
import Tinymce from '../../formgen/src/components/tinymce'

export default {
  components: { Tinymce },
  data() {
    return {
      val: '12121'
    }
  }
}
</script>
