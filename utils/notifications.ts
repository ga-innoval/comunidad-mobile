import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

type NotificationsModule = typeof import('expo-notifications');

/**
 * Desde SDK 55, importar `expo-notifications` dentro de Expo Go en Android lanza un error
 * al cargar el módulo (las push se quitaron de Expo Go en SDK 53). En los builds de EAS
 * el módulo se carga normal. Devuelve `null` en Expo Go Android para que la app arranque.
 */
export const isExpoGoAndroid =
  Platform.OS === 'android' &&
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

export function loadNotifications(): NotificationsModule | null {
  if (isExpoGoAndroid) {
    return null;
  }
  return require('expo-notifications');
}
