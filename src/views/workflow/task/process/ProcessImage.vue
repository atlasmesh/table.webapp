<template>
  <ProcessViewer :finished-info="processDiagramData" :xml="processDiagramData.bpmnXml" style="height: 800px" />
</template>
<script>
import ProcessViewer from '@/views/workflow/designer/ProcessViewer.vue'
import { getProcessDiagramData } from '@/api/workflow/todo'

export default {
  name: 'ProcessImage',
  components: { ProcessViewer },
  data() {
    return {
      instanceId: null,
      processDiagramData: {}
    }
  },
  created() {
    this.instanceId = this.$route.query && this.$route.query.procInsId
    getProcessDiagramData({ processInstanceId: this.instanceId }).then((res) => {
      this.processDiagramData = res.data
    })
  }
}
</script>

<style lang="scss" scoped></style>
