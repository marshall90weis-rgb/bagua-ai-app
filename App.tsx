import React, { useEffect, useState, useCallback } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { configureRevenueCat } from './src/lib/purchases';
import { getOnboardingStatus, setOnboardingCompleted } from './src/lib/storage';
import {
  requestNotificationPermission,
  setNotificationHandler,
  scheduleDailyOracle,
  scheduleEveningReflection,
} from './src/lib/notifications';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { RootNavigator } from './src/navigation/RootNavigator';

setNotificationHandler();

export default function App() {
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function init() {
      await configureRevenueCat();

      const status = await getOnboardingStatus();
      if (status === 'completed') {
        setShowOnboarding(false);
      }

      const hasPermission = await requestNotificationPermission();
      if (hasPermission) {
        await scheduleDailyOracle(8); // 8 AM daily
        await scheduleEveningReflection(); // 9 PM daily
      }

      setReady(true);
    }
    init();
  }, []);

  const handleOnboardingComplete = useCallback(async () => {
    setShowOnboarding(false);
  }, []);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#0A0A0F" />
      {showOnboarding ? (
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      ) : (
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      )}
    </SafeAreaProvider>
  );
}
