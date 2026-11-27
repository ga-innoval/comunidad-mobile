// Envuelve react-native-dotenv para que solo transforme el código del proyecto.
//
// react-native-dotenv reemplaza cualquier `process.env.X` con el entorno del proceso que transforma.
// Desde SDK 55 los workers de Metro traen JEST_WORKER_ID y Reanimated quedaba compilado como si
// corriera en Jest (crash en iOS). En SDK 56 Metro carga babel.config.js sin nombre de archivo, así que
// `overrides` con `exclude: /node_modules/` ya no sirve; aquí se revisa el archivo en cada visita.
const dotenv = require('react-native-dotenv');

const isNodeModule = (state) => {
  const filename = (state && state.filename) || '';
  return filename.includes('/node_modules/') || filename.includes('\\node_modules\\');
};

module.exports = (api, options) => {
  const plugin = dotenv(api, options);
  const visitor = {};
  for (const [key, fn] of Object.entries(plugin.visitor)) {
    visitor[key] = function (path, state) {
      if (isNodeModule(state)) {
        return;
      }
      return fn.call(this, path, state);
    };
  }
  return { ...plugin, name: 'dotenv-project-only', visitor };
};
