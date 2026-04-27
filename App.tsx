import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { HomeScreen } from './src/screens/HomeScreen';
import { configureRevenueCat } from './src/lib/purchases';

export default function App() {
  useEffect(() => {
    configureRevenueCat();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#0a0a0f" />
      <HomeScreen />
    </SafeAreaProvider>
  );
}
