import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ReportsProvider } from "@/context/ReportsContext";
import { colors } from "@/constants/theme";

export default function RootLayout() {
  return (
    <ReportsProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="report/new" options={{ presentation: "modal" }} />
      </Stack>
    </ReportsProvider>
  );
}
