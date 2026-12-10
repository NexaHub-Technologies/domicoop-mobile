import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import * as SystemUI from "expo-system-ui";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { lightColors, darkColors, type Palette } from "@/constants/theme";

export type ThemePreference = "light" | "dark" | "system";

interface ThemeContextType {
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  isDarkMode: boolean;
  colors: Palette;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  setTheme: () => {},
  isDarkMode: false,
  colors: lightColors,
});

export const useTheme = () => useContext(ThemeContext);

const THEME_STORAGE_KEY = "@domicoop_theme_preference";

// Start reading saved theme preference immediately at module load in parallel with session hydration.
const savedThemePromise = AsyncStorage.getItem(THEME_STORAGE_KEY).catch(() => null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemePreference>("light");
  const systemColorScheme = useColorScheme();

  useEffect(() => {
    let mounted = true;
    savedThemePromise.then((saved) => {
      if (mounted && (saved === "light" || saved === "dark" || saved === "system")) {
        setThemeState(saved);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const isDarkMode = theme === "system" ? systemColorScheme === "dark" : theme === "dark";
  const colors = isDarkMode ? darkColors : lightColors;

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.sand).catch(() => {});
  }, [colors.sand]);

  const setTheme = useCallback((newTheme: ThemePreference) => {
    setThemeState(newTheme);
    AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme).catch(() => {});
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, isDarkMode, colors }),
    [theme, setTheme, isDarkMode, colors],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export default ThemeContext;
