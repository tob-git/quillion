import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { theme } from '../src/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" backgroundColor={theme.colors.bg} />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: theme.colors.bg,
          },
          headerTintColor: theme.colors.text,
          headerTitleStyle: {
            fontWeight: '600',
            fontSize: 18,
          },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'Upload Document',
            headerShown: true,
          }}
        />
        <Stack.Screen
          name="questions/[jobId]"
          options={{
            title: 'Quiz Questions',
            headerShown: true,
          }}
        />
      </Stack>
    </>
  );
}
