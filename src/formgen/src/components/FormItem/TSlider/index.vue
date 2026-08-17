<template>
  <div class="slider-wrapper">
    <van-slider
      v-if="isMobile"
      v-model="changeValue"
      :max="item.max"
      :min="item.min"
      :step="item.step"
      active-color="#1890ff"
    >
      <template #button>
        <div class="custom-slider-button">{{ changeValue }}</div>
      </template>
    </van-slider>
    <el-slider v-else v-model="changeValue" v-bind="{ ...item }" />
  </div>
</template>

<script>
import mixin from '../mixin'
import { isMobile } from '@/utils/validate'
import { Slider } from 'vant'

export default {
  name: 'TSlider',
  components: {
    VanSlider: Slider
  },
  mixins: [mixin],
  data() {
    return {
      isMobile: isMobile()
    }
  },
  methods: {
    handleChange(val) {}
  }
}
</script>

<style lang="scss" scoped>
// 移动端
@media screen and (max-width: 768px) {
  .slider-wrapper {
    padding: 0px 5px;
  }
}

.custom-slider-button {
  width: 26px;
  color: #fff;
  font-size: 10px;
  line-height: 18px;
  text-align: center;
  background-color: var(--color-primary);
  border-radius: 100px;
}
</style>
