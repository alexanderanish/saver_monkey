import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "../global.css";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="review" options={{ presentation: "modal", headerShown: true, title: "Weekly Review" }} />
        <Stack.Screen name="settings" options={{ presentation: "modal", headerShown: true, title: "Settings" }} />
      </Stack>
    </>
  );
}
