import 'react-native-gesture-handler';
import React, { useMemo, useReducer } from 'react';

import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoginNavigation } from './navigation/login';
import {
  setUserSession,
  removeUserSession,
  getUserSession,
  AuthContext,
  setMenuSurvey,
  getMenuSurvey,
  setPushToken,
  getPushToken,
  removePushToken,
} from './App.Provider';
import Navigation from './navigation';

import { loadNotifications } from './utils/notifications';
import * as Device from 'expo-device';

import useCachedResources from './hooks/useCachedResources';

import { altatecaApi, backend } from './constants/Backend';

import { Platform, UIManager } from 'react-native';
import { Loader } from './components/Loader';

import { ChangePasswordScreen } from './screens/Change.Password.Screen';
import { BottomInsetView } from './components/Bottom.Inset.View';
import { ThemeProvider } from './Theme.Provider';
import {
  deleteSecureItem,
  secureSave,
  storeIsPrivacyTermsSigned,
} from './utils/storage';

import { LogBox } from 'react-native';
import {
  clearAuthInterceptors,
  setAccessTokenInterceptor,
  setRefreshTokenInterceptor,
} from './utils/backend';
import { User, UserSession } from './types';
import {
  MENU_SURVEY_HOUR,
  applyLocationUpdate,
  getCampoToSync,
  initialLoginState,
  loginReducer,
  mapTokenResponseToUser,
  nextMenuSurveyFlag,
} from './logic/auth';
LogBox.ignoreLogs(['Warning: ...']); // Ignore log notification by message
LogBox.ignoreAllLogs(); //Ignore all log notifications

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function App() {
  const isLoadingComplete = useCachedResources();

  const [loginState, dispatch] = useReducer(loginReducer, initialLoginState);

  const signOut = async () => {
    const session = await getUserSession();
    const token = await getPushToken();
    // Primero se quitan los interceptores: si el token ya expiró, delete_device no debe
    // disparar otro refresh (y otro signOut).
    clearAuthInterceptors();
    if (token && session) {
      try {
        await backend.post(
          'notificaciones/delete_device/',
          {
            user: session.id,
            token: token,
          },
          {
            headers: {
              Authorization: `Bearer ${session.accessToken}`,
            },
          }
        );
      } catch (error) {}
    }
    await removePushToken();
    await deleteSecureItem(
      'refreshToken',
      'Hubo un problema al borrar el token de refrescamiento'
    );
    await removeUserSession();
    dispatch({ type: 'LOGOUT' });
  };

  const authContext: any = useMemo(
    () => ({
      signIn: async (username: string, password: string) => {
        let user: any = null;

        await backend
          .post('api/token/', { username, password })
          .then(async (response) => {
            const { access, refresh, ...userData } = response.data;

            setAccessTokenInterceptor(access);

            await secureSave(
              'refreshToken',
              refresh,
              'Hubo un problema al guardar el token de refrescamiento'
            );
            setRefreshTokenInterceptor(async () => {
              await signOut();
            });

            user = mapTokenResponseToUser(userData, access);
            setUserSession(user);
            storeIsPrivacyTermsSigned(true);

            try {
              registerForPushNotificationsAsync().then((pushToken) => {
                if (!pushToken) {
                  return;
                }
                setPushToken(pushToken);

                backend.post(
                  'dispositivos/',
                  {
                    push_token: pushToken,
                    platform: Platform.OS,
                    name: Device.deviceName,
                    user: user.id,
                  },
                  {
                    headers: {
                      Authorization: `Bearer ${access}`,
                    },
                  }
                );
              });
            } catch {}
            /** */
            dispatch({
              type: 'LOGIN',
              user: user,
            });
          })
          .catch((error) => {
            if (error.response.status === 401) {
              throw new Error('Usuario o contraseña incorrectos');
            }
          });
      },

      signOut: signOut,

      user: loginState.user,
    }),
    [loginState.user]
  );

  const getUserWithUpdatedLocation = async ({
    user,
  }: {
    user: UserSession;
  }): Promise<UserSession> => {
    try {
      const res = await altatecaApi.get(
        `empleados/registro_nomina/?codigo_empleado=${user.username}`
        //`empleados/registro_nomina/?codigo_empleado=${'150060'}` // DEBUG ONLY
      );

      const campoDeNomina = getCampoToSync(res.data, user);
      if (campoDeNomina !== null) {
        try {
          const res = await backend.put('api/campo_usuario/', {
            campo: campoDeNomina,
          });
          return applyLocationUpdate(user, res.data);
        } catch (error) {}
      }
    } catch (error) {}
    return user;
  };

  const retreiveUserSession = async () => {
    let user = null;
    user = await getUserSession();
    if (user) {
      setAccessTokenInterceptor(user.accessToken);
      setRefreshTokenInterceptor(async () => {
        await signOut();
      });
      user = await getUserWithUpdatedLocation({
        user,
      });
      await setUserSession(user);
    }

    dispatch({
      type: 'RETRIEVE',
      user: user,
    });
  };

  const checkForSurvey = async () => {
    const time = new Date().getHours();
    const storedFlag = time < MENU_SURVEY_HOUR ? '' : await getMenuSurvey();
    const nextFlag = nextMenuSurveyFlag(time, storedFlag);
    if (nextFlag !== null) {
      setMenuSurvey(nextFlag);
    }
  };

  async function registerForPushNotificationsAsync() {
    const Notifications = loadNotifications();
    if (!Notifications) {
      return;
    }
    let token;
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      return;
    }
    token = (await Notifications.getExpoPushTokenAsync()).data;
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    return token;
  }

  React.useEffect(() => {
    checkForSurvey();
    retreiveUserSession();
  }, []);

  if (!isLoadingComplete || loginState.isLoading) {
    return <Loader />;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthContext.Provider value={authContext}>
          <BottomInsetView>
            {loginState.user ? (
              loginState.user.passChanged === false ? (
                <ChangePasswordScreen />
              ) : (
                <Navigation />
              )
            ) : (
              <LoginNavigation />
            )}
          </BottomInsetView>
        </AuthContext.Provider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
