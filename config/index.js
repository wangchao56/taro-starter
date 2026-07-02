const path = require('path')

const config = {
  projectName: 'taro-starter',
  date: '2026-07-02',
  designWidth: 750,
  deviceRatio: {
    640: 2.34 / 2,
    750: 1,
    828: 1.81 / 2
  },
  sourceRoot: 'src',
  outputRoot: 'dist',
  plugins: [],
  // 路径别名：源码中 import xxx from '@/foo' 会被解析成 src/foo
  alias: {
    '@': path.resolve(__dirname, '..', 'src')
  },
  // 供 DefinePlugin 在编译期替换 process.env.XXX；浏览器里没有 process 全局
  env: {
    TARO_APP_SERVER: JSON.stringify(process.env.TARO_APP_SERVER || ''),
    TARO_APP_API_KEY: JSON.stringify(process.env.TARO_APP_API_KEY || '')
  },
  defineConstants: {
  },
  copy: {
    patterns: [
    ],
    options: {
    }
  },
  framework: 'react',
  // 解决 taro-ui input 无法输入的问题
  compiler: {
    type: 'webpack5',
    prebundle: {
      enable: false
    }
  },
  cache: {
    enable: false
  },
  mini: {
    webpackChain(chain) {
      // Node 20+ 下 webpack 5.83 的 WasmHash 与新版 Buffer 不兼容，强制 sha256 规避
      chain.output.hashFunction('sha256');
    },
    postcss: {
      pxtransform: {
        enable: true,
        config: {}
      },
      url: {
        enable: true,
        config: {
          limit: 1024
        }
      },
      cssModules: {
        enable: false,
        config: {
          namingPattern: 'module',
          generateScopedName: '[name]__[local]___[hash:base64:5]'
        }
      }
    }
  },
  h5: {
    publicPath: '/',
    staticDirectory: 'static',
    webpackChain(chain) {
      chain.output.hashFunction('sha256');
    },
    postcss: {
      autoprefixer: {
        enable: true,
        config: {}
      },
      cssModules: {
        enable: false,
        config: {
          namingPattern: 'module',
          generateScopedName: '[name]__[local]___[hash:base64:5]'
        }
      }
    },
    esnextModules: ['taro-ui']
  }
}

module.exports = function (merge) {
  if (process.env.NODE_ENV === 'development') {
    return merge({}, config, require('./dev'))
  }
  return merge({}, config, require('./prod'))
}
