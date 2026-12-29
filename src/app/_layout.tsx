import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';

import { colors } from '../theme';

// A profile opened from a link still gets a back button to the search screen.
export const unstable_settings = { anchor: 'index' };

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.dark },
          headerTintColor: '#fff',
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="index" options={{ title: 'Swifty Companion' }} />
        <Stack.Screen name="user/[login]" options={{ title: 'Profile' }} />
      </Stack>
    </>
  );
}
