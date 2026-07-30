import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#0a0a0f' },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen
        name="forgot-password"
        options={{
          presentation: 'modal',
          headerShown: true,
          headerTitle: 'Reset Password',
          headerStyle: { backgroundColor: '#111118' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' },
          headerShadowVisible: false,
        }}
      />
    </Stack>
  );
}
