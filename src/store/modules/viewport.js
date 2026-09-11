const readViewport = () => ({
  width: typeof window === 'undefined' ? 1280 : window.innerWidth,
  height: typeof window === 'undefined' ? 720 : window.innerHeight
})

const viewportModule = {
  namespaced: true,
  state: readViewport(),
  getters: {
    isMobile: (state) => state.width < 768,
    isCompact: (state) => state.width < 1000
  },
  mutations: {
    setViewport(state, payload) {
      const width = Number(payload && payload.width)
      const height = Number(payload && payload.height)
      if (Number.isFinite(width) && width > 0) state.width = width
      if (Number.isFinite(height) && height > 0) state.height = height
    }
  }
}

export default viewportModule
