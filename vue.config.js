const path = require('path')
const cdnDependencies = require('./dependencies.cdn')
const name = process.env['VUE_APP_TITLE ']

function resolve(dir) {
  return path.join(__dirname, dir)
}

// CDN 相关
const isCDN = process.env.VUE_APP_CDN == 'ON'
const externals = {}
cdnDependencies.forEach((pkg) => {
  externals[pkg.name] = pkg.library
})
const cdn = {
  css: cdnDependencies.map((e) => e.css).filter((e) => e),
  js: cdnDependencies.map((e) => e.js).filter((e) => e)
}

module.exports = {
  publicPath: '/',
  transpileDependencies: ['element-ui'],
  // 开启EsLint检查
  lintOnSave: process.env.NODE_ENV === 'development',
  productionSourceMap: false,
  devServer: {
    allowedHosts: 'all',
    open: true,
    port: 8888,
    // 开发环境默认开启反向代理，如果不需要请自行注释
    proxy: {
      [process.env.VUE_APP_API_ROOT]: {
        target: process.env.VUE_APP_API_PROXY_TARGET || 'https://apitive.onwno.com',
        changeOrigin: true,
        ws: true // enable websocket proxy
      }
    }
  },
  css: {
    loaderOptions: {
      sass: {
        sassOptions: { outputStyle: 'expanded' }
      }
    }
  },
  configureWebpack: {
    // provide the app's title in webpack's name field, so that
    // it can be accessed in index.html to inject the correct title.
    name: name,
    resolve: {
      alias: {
        '@': resolve('src')
      },
      fallback: {
        util: require.resolve('util/')
      }
    }
  },
  chainWebpack(config) {
    // it can improve the speed of the first screen, it is recommended to turn on preload
    if (config.plugins.has('preload')) {
      config.plugin('preload').tap(() => [
        {
          rel: 'preload',
          // to ignore runtime.js
          // https://github.com/vuejs/vue-cli/blob/dev/packages/@vue/cli-service/lib/config/app.js#L171
          fileBlacklist: [/\.map$/, /hot-update\.js$/, /runtime\..*\.js$/],
          include: 'initial'
        }
      ])
    }

    // when there are many pages, it will cause too many meaningless requests
    if (config.plugins.has('prefetch')) {
      config.plugins.delete('prefetch')
    }

    // 开启cdn
    if (isCDN) {
      config.externals = externals
    }

    // set svg-sprite-loader
    config.module.rule('svg').exclude.add(resolve('src/formgen/src/assets/icons')).end()
    config.module
      .rule('icons')
      .test(/\.svg$/)
      .include.add(resolve('src/formgen/src/assets/icons'))
      .end()
      .use('svg-sprite-loader')
      .loader('svg-sprite-loader')
      .options({
        symbolId: 'icon-[name]'
      })
      .end()

    config
      .plugin('html')
      .tap((args) => {
        args[0].title = process.env.VUE_APP_TITLE
        if (isCDN) {
          args[0].cdn = cdn
        }
        args[0].debugTool = process.env.VUE_APP_DEBUG_TOOL
        return args
      })
      .end()

    config.when(process.env.NODE_ENV !== 'development', (config) => {
      config.optimization.splitChunks({
        chunks: 'all',
        cacheGroups: {
          libs: {
            name: 'chunk-libs',
            test: /[\\/]node_modules[\\/]/,
            priority: 10,
            chunks: 'initial' // only package third parties that are initially dependent
          },
          elementUI: {
            name: 'chunk-elementUI', // split elementUI into a single package
            priority: 20, // the weight needs to be larger than libs and app or it will be packaged into libs or app
            test: /[\\/]node_modules[\\/]_?element-ui(.*)/ // in order to adapt to cnpm
          },
          commons: {
            name: 'chunk-commons',
            test: resolve('src/components'), // can customize your rules
            minChunks: 3, //  minimum common number
            priority: 5,
            reuseExistingChunk: true
          }
        }
      })
      // https:// webpack.js.org/configuration/optimization/#optimizationruntimechunk
      config.optimization.runtimeChunk('single')
    })
  }
}
