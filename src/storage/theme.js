import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, createContext, useContext } from 'react';

export const ThemeContext = createContext();

export const lightTheme = {
  bg: '#F8F9FF',
  card: '#fff',
  primary: '#6C63FF',
  text: '#333',
  subtext: '#888',
  border: '#E0E0E0',
  headerBg: '#6C63FF',
  headerText: '#fff',
  progressBg: '#9B94FF',
  danger: '#F44336',
  success: '#4CAF50',
  warning: '#FF9800',
};

export const darkTheme = {
  bg: '#1a1a2e',
  card: '#16213e',
  primary: '#6C63FF',
  text: '#eaeaea',
  subtext: '#a0a0a0',
  border: '#2a2a4a',
  headerBg: '#0f3460',
  headerText: '#fff',
  progressBg: '#4a4a8a',
  danger: '#ff6b6b',
  success: '#6bcb77',
  warning: '#ffd93d',
};

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const saved = await AsyncStorage.getItem('darkMode');
      if (saved !== null) setIsDark(JSON.parse(saved));
    } catch (e) { console.log(e); }
  };

  const toggleTheme = async () => {
    const newValue = !isDark;
    setIsDark(newValue);
    try {
      await AsyncStorage.setItem('darkMode', JSON.stringify(newValue));
    } catch (e) { console.log(e); }
  };

  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}