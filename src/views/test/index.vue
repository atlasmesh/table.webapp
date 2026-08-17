<template>
  <text-copy text="啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊啊" />
</template>

<script>
import TextCopy from '../form/data/components/TextCopy'

export default {
  name: 'Test',
  components: { TextCopy },
  data() {
    return {
      timeRangeList: [
        {
          text: '8:00-9:00',
          status: '可预约'
        },
        {
          text: '9:00-10:00',
          status: '可预约'
        },
        {
          text: '10:00-11:00',
          status: '可预约'
        },
        {
          text: '11:00-12:00',
          status: '可预约'
        },
        {
          text: '12:00-13:00',
          status: '可预约'
        },
        {
          text: '13:00-14:00',
          status: '可预约'
        },
        {
          text: '14:00-15:00',
          status: '可预约'
        },
        {
          text: '15:00-16:00',
          status: '可预约'
        },
        {
          text: '16:00-17:00',
          status: '可预约'
        },
        {
          text: '17:00-18:00',
          status: '可预约'
        },
        {
          text: '18:00-19:00',
          status: '可预约'
        },
        {
          text: '19:00-20:00',
          status: '可预约'
        },
        {
          text: '20:00-21:00',
          status: '可预约'
        },
        {
          text: '21:00-22:00',
          status: '可预约'
        },
        {
          text: '22:00-23:00',
          status: '可预约'
        },
        {
          text: '23:00-24:00',
          status: '可预约'
        }
      ]
    }
  }
}
</script>

<style scoped></style>
