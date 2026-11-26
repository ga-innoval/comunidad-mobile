import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Alert } from 'react-native';
import {
  getIsFirstTime,
  setIsFirstTime,
  getIsTesting,
  storeIsTesting,
  getIsPrivacyTermsSigned,
  storeIsPrivacyTermsSigned,
  secureSave,
  getSecureValueFor,
  deleteSecureItem,
} from '../storage';

beforeEach(async () => {
  await AsyncStorage.clear();
  (SecureStore as any).__reset();
  jest.clearAllMocks();
});

describe('flags en AsyncStorage', () => {
  it('isFirstTime es true por defecto y persiste el valor', async () => {
    expect(await getIsFirstTime()).toBe(true);
    await setIsFirstTime(false);
    expect(await getIsFirstTime()).toBe(false);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@ifFirstTime', 'false');
  });

  it('isTesting es false por defecto y persiste el valor', async () => {
    expect(await getIsTesting()).toBe(false);
    await storeIsTesting(true);
    expect(await getIsTesting()).toBe(true);
  });

  it('privacyTerms es false por defecto y persiste el valor', async () => {
    expect(await getIsPrivacyTermsSigned()).toBe(false);
    await storeIsPrivacyTermsSigned(true);
    expect(await getIsPrivacyTermsSigned()).toBe(true);
  });
});

describe('SecureStore', () => {
  it('guarda, lee y borra un valor', async () => {
    await secureSave('refreshToken', 'abc', 'error');
    expect(await getSecureValueFor('refreshToken')).toBe('abc');
    await deleteSecureItem('refreshToken', 'error');
    expect(await getSecureValueFor('refreshToken')).toBeNull();
  });

  it('muestra un Alert con el mensaje si falla al guardar', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    (SecureStore.setItemAsync as jest.Mock).mockRejectedValueOnce(
      new Error('x')
    );
    await secureSave('k', 'v', 'No se pudo guardar');
    expect(alert).toHaveBeenCalledWith('No se pudo guardar');
  });

  it('muestra un Alert con el mensaje si falla al borrar', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    (SecureStore.deleteItemAsync as jest.Mock).mockRejectedValueOnce(
      new Error('x')
    );
    await deleteSecureItem('k', 'No se pudo borrar');
    expect(alert).toHaveBeenCalledWith('No se pudo borrar');
  });
});
