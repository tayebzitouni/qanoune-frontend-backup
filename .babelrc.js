const path = require('path')
const jsConfig = require('./tsconfig.json')

module.exports = {
  presets: ['@babel/preset-react', '@babel/preset-env'],
  plugins: [
    [
      'module-resolver',
      { root: [path.resolve(jsConfig.compilerOptions.baseUrl)] },
    ],
    [
      '@babel/plugin-transform-runtime',
      {
        regenerator: true,
      },
    ],
  ],
}
