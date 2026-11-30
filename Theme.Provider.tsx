import { createContext, useState, useEffect } from "react";
import { primaryColor as DefaultPrimary } from "./constants/Colors";

import AsyncStorage from "@react-native-async-storage/async-storage";
import useColorScheme from "./hooks/useColorScheme";

type ThemeType = "dark" | "light";
/** Lo que eligió el usuario. "system" sigue el modo claro/oscuro del teléfono. */
export type ThemePreference = ThemeType | "system";

export function resolveAppTheme(
  preference: ThemePreference,
  systemScheme: ThemeType
): ThemeType {
  return preference === "system" ? systemScheme : preference;
}

interface ThemeContext {
  /** Tema efectivo (ya resuelto contra el del sistema). */
  appTheme: ThemeType;
  themePreference: ThemePreference;
  setAppTheme: (preference: ThemePreference) => void;
  primaryColor: string;
  setPrimaryColor: (primaryColor: string) => void;
}

const ThemeContext = createContext<ThemeContext>({
  appTheme: "light",
  themePreference: "system",
  setAppTheme: () => {},
  primaryColor: DefaultPrimary,
  setPrimaryColor: () => {},
});

const ThemeProvider = ({ children }: any) => {
  const systemScheme = useColorScheme();
  const [themePreference, setAppTheme] = useState<ThemePreference>("system");
  const [primaryColor, setPrimaryColor] = useState<string>(DefaultPrimary);
  const appTheme = resolveAppTheme(
    themePreference,
    systemScheme === "dark" ? "dark" : "light"
  );

  const fetchStoredAppTheme = async () => {
    setAppTheme(await getStoredAppTheme());
  };

  const fetchStoredPrimaryColor = async () => {
    let storedPrimaryColor = await getStoredPrimaryColor();
    if (!storedPrimaryColor) {
      storedPrimaryColor = DefaultPrimary;
    }
    setPrimaryColor(storedPrimaryColor);
  };

  useEffect(() => {
    fetchStoredAppTheme();
    fetchStoredPrimaryColor();
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        appTheme,
        themePreference,
        setAppTheme,
        primaryColor,
        setPrimaryColor,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export { ThemeContext, ThemeProvider };

const appThemeKey = "app-theme-key";

export const storeAppTheme = async (appTheme: string) => {
  try {
    await AsyncStorage.setItem(appThemeKey, appTheme);
  } catch (err) {}
};

export const getStoredAppTheme = async (): Promise<ThemePreference> => {
  try {
    const appTheme = await AsyncStorage.getItem(appThemeKey);
    if (appTheme === "light" || appTheme === "dark" || appTheme === "system") {
      return appTheme;
    }
  } catch (err) {}
  return "system";
};

const primaryColorKey = "primary-color-key";

export const storePrimaryColor = async (primaryColor: string) => {
  try {
    await AsyncStorage.setItem(primaryColorKey, primaryColor);
  } catch (err) {}
};

export const getStoredPrimaryColor = async () => {
  try {
    const primaryColor = await AsyncStorage.getItem(primaryColorKey);
    if (primaryColor) {
      return primaryColor;
    }
    return DefaultPrimary;
  } catch (err) {}
};
