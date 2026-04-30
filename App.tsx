import React, { useEffect, useState, useCallback } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import type { LinkingOptions } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import { configureRevenueCat } from './src/lib/purchases';
import { getOnboardingStatus, setOnboardingCompleted } from './src/lib/storage';
import {
  requestNotificationPermission,
  setNotificationHandler,
  scheduleDailyOracle,
  scheduleEveningReflection,
} from './src/lib/notifications';
import { parseDeepLink } from './src/lib/deepLink';
import { setInviterCode, claimInviteReward } from './src/lib/referral';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { RootNavigator } from './src/navigation/RootNavigator';

setNotificationHandler();

const prefix = Linking.createURL('/');

const linking: LinkingOptions<object> = {
  prefixes: [prefix, 'baguaoracle://', 'https://baguaoracle.app'],
  config: {
    screens: {
      Main: {
        screens: {
          Home: '',
        },
      },
    },
  },
};

export default function App() {
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [ready, setReady] = useState(false);

  const handleDeepLink = useCallback(async (url: string | null) => {
    if (!url) return;
    const action = parseDeepLink(url);
    if (!action) return;

    if (action.type === 'invite' && action.payload.code) {
      await setInviterCode(action.payload.code);
      await claimInviteReward(action.payload.code);
    }
  }, []);

  useEffect(() => {
    async function init() {
      await configureRevenueCat();

      const status = await getOnboardingStatus();
      if (status === 'completed') {
        setShowOnboarding(false);
      }

      const hasPermission = await requestNotificationPermission();
      if (hasPermission) {
        await scheduleDailyOracle(8);
        await scheduleEveningReflection();
      }

      const initialURL = await Linking.getInitialURL();
      await handleDeepLink(initialURL);

      setReady(true);
    }
    init();
  }, [handleDeepLink]);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', (event: { url: string }) => {
      handleDeepLink(event.url);
    });
    return () => {
      subscription.remove();
    };
  }, [handleDeepLink]);

  const handleOnboardingComplete = useCallback(async () => {
    await setOnboardingCompleted();
    setShowOnboarding(false);
  }, []);

  if (!ready) return null;

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor="#0A0A0F" />
        {showOnboarding ? (
          <OnboardingScreen onComplete={handleOnboardingComplete} />
        ) : (
          <NavigationContainer linking={linking}>
            <RootNavigator />
          </NavigationContainer>
        )}
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
