import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  storeAppTheme,
  getStoredAppTheme,
  storePrimaryColor,
  getStoredPrimaryColor,
} from '../Theme.Provider';
import { primaryColor } from '../constants/Colors';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('tema guardado', () => {
  // GOTCHA: el default 'light' hace que nunca se use el esquema del sistema.
  it('devuelve "light" si no hay tema guardado', async () => {
    expect(await getStoredAppTheme()).toBe('light');
  });

  it('persiste el tema', async () => {
    await storeAppTheme('dark');
    expect(await getStoredAppTheme()).toBe('dark');
  });
});

describe('color primario guardado', () => {
  it('devuelve el color por defecto si no hay uno guardado', async () => {
    expect(await getStoredPrimaryColor()).toBe(primaryColor);
  });

  it('persiste el color', async () => {
    await storePrimaryColor('#123456');
    expect(await getStoredPrimaryColor()).toBe('#123456');
  });
});
