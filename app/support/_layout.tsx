import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';

function SupportLayoutContent() {
  const { colors, isDarkMode } = useTheme();

  return (
    <>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          gestureEnabled: true,
          gestureDirection: 'horizontal',
          contentStyle: {
            backgroundColor: colors.sand,
          },
        }}
      >
        <Stack.Screen name="index" />
      </Stack>
    </>
  );
}

export default function SupportLayout() {
  return (
    <SafeAreaProvider>
      <SupportLayoutContent />
    </SafeAreaProvider>
  );
}
