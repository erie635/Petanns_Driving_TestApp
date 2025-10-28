import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminPortal" />
      <Stack.Screen name="EditedAccounts" />
    </Stack>
  );
}