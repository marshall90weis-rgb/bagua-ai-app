import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { AppNavigator } from './src/navigation/AppNavigator';
import { configureRevenueCat } from './src/lib/purchases';

export default function App() {
  useEffect(() => {
    configureRevenueCat();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" backgroundColor="#0a0a0f" />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
