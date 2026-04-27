import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../screens/HomeScreen';
import { DailyOracleScreen } from '../screens/DailyOracleScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { ExploreScreen } from '../screens/ExploreScreen';

const Tab = createBottomTabNavigator();

const GOLD = '#C9A84C';
const INACTIVE = '#3a3a3a';
const BAR_BG = '#0d0d14';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

function tabIcon(
  name: IoniconName,
  focusedName: IoniconName
): (props: { focused: boolean; color: string; size: number }) => React.ReactElement {
  return ({ focused, color, size }) => (
    <Ionicons name={focused ? focusedName : name} size={size} color={color} />
  );
}

export function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: BAR_BG,
          borderTopColor: 'rgba(201,168,76,0.15)',
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarActiveTintColor: GOLD,
        tabBarInactiveTintColor: INACTIVE,
        tabBarLabelStyle: {
          fontSize: 10,
          letterSpacing: 0.8,
          fontWeight: '500',
        },
      }}
    >
      <Tab.Screen
        name="Oracle"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Oracle',
          tabBarIcon: tabIcon('telescope-outline', 'telescope'),
        }}
      />
      <Tab.Screen
        name="Daily"
        component={DailyOracleScreen}
        options={{
          tabBarLabel: 'Daily',
          tabBarIcon: tabIcon('sunny-outline', 'sunny'),
        }}
      />
      <Tab.Screen
        name="Journal"
        component={HistoryScreen}
        options={{
          tabBarLabel: 'Journal',
          tabBarIcon: tabIcon('book-outline', 'book'),
        }}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarLabel: 'Explore',
          tabBarIcon: tabIcon('compass-outline', 'compass'),
        }}
      />
    </Tab.Navigator>
  );
}
