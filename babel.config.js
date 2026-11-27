module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    overrides: [
      {
        // react-native-dotenv reemplaza cualquier `process.env.X` con el entorno del proceso que
        // transforma. En SDK 55 los workers de Metro traen JEST_WORKER_ID y Reanimated quedaba
        // compilado como si corriera en Jest (crash en iOS). Solo se aplica al código del proyecto.
        exclude: /node_modules/,
        plugins: ["module:react-native-dotenv"],
      },
    ],
  };
};
