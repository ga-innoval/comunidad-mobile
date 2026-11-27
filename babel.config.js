module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    // react-native-dotenv solo sobre el código del proyecto (ver babel/dotenv-project-only.js).
    plugins: ["./babel/dotenv-project-only"],
  };
};
