const path = require('path');
const TerserPlugin = require('terser-webpack-plugin');
// 获取entities下的所有文件名（除了index.ts），并用数组形式返回
const entities = require('glob').sync('./src/entities/*.ts', {
  ignore: ['./src/entities/index.ts'],
}).map(fullPath => {
  fullPath.replace('.ts', '')
  const relative = path.relative('src/entities', fullPath);
  const element = relative.replace('.ts', '');
  return element;
});
console.log('保留实体类名，避免反射元数据失效entities:', entities);


module.exports = {
  entry: './src/index.ts',
  target: 'node', // 重点：告诉webpack这是node环境，不打包node内置模块
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
    ],
  },
  resolve: {
    extensions: ['.ts', '.js'],
    fallback: {
      // 禁止webpack打包node内置模块，运行时用node自带的
      crypto: false,
      fs: false,
      path: false,
      os: false,
      net: false,
      tls: false,
      // 如果你用到别的node模块也加上
    },
  },
  output: {
    filename: 'index.js',
    path: path.resolve(__dirname, 'dist'),
  },
  optimization: {
    minimize: true,
    minimizer: [
      new TerserPlugin({
        terserOptions: {
          mangle: {
            reserved: entities, // 保留实体类名，避免反射元数据失效
          },
          compress: {
            // drop_console: true,    // 去除console.log
            passes: 3, // 多遍压缩，效果更好
          },
          format: {
            comments: false, // 不保留注释
          },
        },
        extractComments: false, // 不生成单独的注释文件
      }),
    ],
  },
  node: {
    // 确保一些全局变量正常
    __dirname: false,
    __filename: false,
  },
};
