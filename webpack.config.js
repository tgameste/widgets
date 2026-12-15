const webpack = require('webpack');
const path = require('path');

const mode = process.env.NODE_ENV || 'development';

module.exports = {
  mode,
  // Never use an eval-based devtool (webpack's development default). Package dists are bundled again by
  // consumers and by our own downstream packages; code hidden inside eval("...") strings cannot be rewritten
  // by those bundlers, which breaks exports such as `withMetrics` under Vite/Rolldown.
  devtool: mode === 'production' ? false : 'source-map',
  entry: './src/index.ts',
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx', '.scss'],
    alias: {
      'process/browser': require.resolve('process/browser.js'),
    },
    fallback: {
      fs: false,
      process: require.resolve('process/browser'),
      'process/browser': require.resolve('process/browser.js'),
      crypto: require.resolve('crypto-browserify'),
      querystring: require.resolve('querystring-es3'),
      os: require.resolve('os-browserify/browser'),
      stream: require.resolve('stream-browserify'),
      vm: require.resolve('vm-browserify'),
      util: require.resolve('util/'),
      url: require.resolve('url/'),
    },
  },
  plugins: [
    new webpack.ProvidePlugin({
      process: 'process/browser',
    }),
  ],
  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/,
        exclude: /node_modules/,
        use: 'ts-loader',
      },
      {
        test: /\.css$/,
        exclude: /node_modules/,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.scss$/,
        use: [
          'style-loader', // Injects styles into DOM
          'css-loader', // Turns CSS into CommonJS
          'sass-loader', // Compiles Sass to CSS
        ],
        exclude: /node_modules/,
      },
    ],
  },
  stats: {
    // While building and running the sample app when sass-loader is used we get a lot of deprecation warnings
    // This is a workaround to suppress them untill we move away from sass-loader
    warningsFilter: [/sass-loader/],
  },
};
