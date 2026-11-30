import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  storeAppTheme,
  getStoredAppTheme,
  storePrimaryColor,
  getStoredPrimaryColor,
  resolveAppTheme,
} from '../Theme.Provider';
import { primaryColor } from '../constants/Colors';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('tema guardado', () => {
  it('sigue al sistema si no hay tema guardado', async () => {
    expect(await getStoredAppTheme()).toBe('system');
  });

  it('un valor inválido guardado también sigue al sistema', async () => {
    await AsyncStorage.setItem('app-theme-key', 'azul');
    expect(await getStoredAppTheme()).toBe('system');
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

describe('resolveAppTheme', () => {
  it('"system" usa el modo del teléfono', () => {
    expect(resolveAppTheme('system', 'dark')).toBe('dark');
    expect(resolveAppTheme('system', 'light')).toBe('light');
  });

  it('una elección explícita gana sobre el sistema', () => {
    expect(resolveAppTheme('light', 'dark')).toBe('light');
    expect(resolveAppTheme('dark', 'light')).toBe('dark');
  });
});
