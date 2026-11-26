import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  setUserSession,
  getUserSession,
  removeUserSession,
  setMenuSurvey,
  getMenuSurvey,
  removeMenuSurvey,
  setPushToken,
  getPushToken,
  removePushToken,
} from '../App.Provider';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('sesión de usuario', () => {
  it('guarda y recupera la sesión como JSON', async () => {
    const user = { id: 1, username: '000123', accessToken: 'tok' };
    await setUserSession(user);
    expect(await getUserSession()).toEqual(user);
  });

  it('devuelve null si no hay sesión y tras removerla', async () => {
    expect(await getUserSession()).toBeNull();
    await setUserSession({ id: 1 });
    await removeUserSession();
    expect(await getUserSession()).toBeNull();
  });
});

describe('encuesta de menú', () => {
  it('devuelve "" por defecto y persiste el valor', async () => {
    expect(await getMenuSurvey()).toBe('');
    await setMenuSurvey('true');
    expect(await getMenuSurvey()).toBe('true');
    await removeMenuSurvey();
    expect(await getMenuSurvey()).toBe('');
  });
});

describe('push token', () => {
  it('devuelve null por defecto y persiste el valor', async () => {
    expect(await getPushToken()).toBeNull();
    await setPushToken('ExponentPushToken[x]');
    expect(await getPushToken()).toBe('ExponentPushToken[x]');
  });

  // GOTCHA (ver CLAUDE.md): removePushToken borra la llave de la encuesta, no la del token.
  // Este test documenta el comportamiento actual; cámbialo cuando se corrija el bug.
  it('GOTCHA: removePushToken borra menuSurvey y deja el push token', async () => {
    await setPushToken('tok');
    await setMenuSurvey('true');
    await removePushToken();
    expect(await getPushToken()).toBe('tok');
    expect(await getMenuSurvey()).toBe('');
  });
});
