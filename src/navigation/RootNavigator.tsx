import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View } from 'react-native';
import { HomeScreen } from '../screens/HomeScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { LearnScreen } from '../screens/LearnScreen';
import { NatalChartScreen } from '../screens/NatalChartScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const BG = '#0A0A0F';
const GOLD = '#C9A84C';

function TabIcon({ emoji, focused, label }: { emoji: string; focused: boolean; label: string }) {
  return (
    <View
      style={{ alignItems: 'center', justifyContent: 'center' }}
      accessibilityLabel={label}
    >
      <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.4 }}>{emoji}</Text>
    </View>
  );
}

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: BG,
          borderTopColor: 'rgba(201,168,76,0.15)',
          borderTopWidth: 1,
          paddingTop: 6,
          paddingBottom: 6,
          height: 56,
        },
        tabBarActiveTintColor: GOLD,
        tabBarInactiveTintColor: '#555',
        tabBarLabelStyle: {
          fontSize: 11,
          letterSpacing: 1,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Oracle',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="☯" focused={focused} label="Oracle tab" />
          ),
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          tabBarLabel: 'Journal',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📜" focused={focused} label="Journal tab" />
          ),
        }}
      />
      <Tab.Screen
        name="Learn"
        component={LearnScreen}
        options={{
          tabBarLabel: 'Learn',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📖" focused={focused} label="Learn tab" />
          ),
        }}
      />
      <Tab.Screen
        name="Natal"
        component={NatalChartScreen}
        options={{
          tabBarLabel: 'Birth Chart',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="⭐" focused={focused} label="Birth Chart tab" />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="⚙️" focused={focused} label="Settings tab" />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={TabNavigator} />
    </Stack.Navigator>
  );
}
