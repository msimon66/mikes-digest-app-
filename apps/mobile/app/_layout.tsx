import { SafeAreaProvider } from 'react-native-safe-area-context';
// Import Stack from expo-router once it is installed:
// import { Stack } from 'expo-router';

// This layout is activated when the project migrates to expo-router.
// Current entry point is App.tsx.
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {/* <Stack screenOptions={{ headerShown: false }} /> */}
    </SafeAreaProvider>
  );
}
