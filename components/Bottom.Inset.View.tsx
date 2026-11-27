import React from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Colors from '../constants/Colors';
import { ThemeContext } from '../Theme.Provider';

/**
 * Desde SDK 54 Android es edge-to-edge obligatorio: la barra de navegación del sistema
 * es transparente y se dibuja sobre la app. Este contenedor reserva su alto en Android
 * para que ningún botón quede debajo. En iOS no cambia nada.
 *
 * El tab bar ya suma este inset por su cuenta; por eso `BottomTab.Navigator` recibe
 * `safeAreaInsets={{ bottom: 0 }}` en Android (ver navigation/index.tsx).
 */
export function BottomInsetView({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const { appTheme } = React.useContext(ThemeContext);

  if (Platform.OS !== 'android') {
    return <>{children}</>;
  }

  return (
    <View
      style={{
        flex: 1,
        paddingBottom: insets.bottom,
        backgroundColor: Colors[appTheme].background,
      }}
    >
      {children}
    </View>
  );
}
