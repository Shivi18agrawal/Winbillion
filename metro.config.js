const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

const config = {
  resolver: {
    blockList: [
      /android\/build\/.*/,
      /node_modules\/.*\/android\/build\/.*/,
    ],
  },
  watchFolders: [],
};

module.exports = mergeConfig(defaultConfig, config);
