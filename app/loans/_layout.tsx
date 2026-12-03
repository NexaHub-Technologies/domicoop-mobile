import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';

function LoansLayoutContent() {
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
        <Stack.Screen name="[id]" />
      </Stack>
    </>
  );
}

export default function LoansLayout() {
  return (
    <SafeAreaProvider>
      <LoansLayoutContent />
    </SafeAreaProvider>
  );
}
