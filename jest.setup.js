/* global jest */
// Zona horaria fija (la de los usuarios) para que los tests de fechas sean deterministas.
process.env.TZ = 'America/Mexico_City';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('expo-secure-store', () => {
  let store = {};
  return {
    setItemAsync: jest.fn(async (key, value) => {
      store[key] = value;
    }),
    getItemAsync: jest.fn(async (key) => (key in store ? store[key] : null)),
    deleteItemAsync: jest.fn(async (key) => {
      delete store[key];
    }),
    __reset: () => {
      store = {};
    },
  };
});
