import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { TransactionListScreen } from '../screens/transactions/TransactionListScreen';
import { AddTransactionScreen } from '../screens/transactions/AddTransactionScreen';
import { EditTransactionScreen } from '../screens/transactions/EditTransactionScreen';
import { ReportsScreen } from '../screens/reports/ReportsScreen';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { BudgetScreen } from '../screens/budget/BudgetScreen';
import { AddBudgetScreen } from '../screens/budget/AddBudgetScreen';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { ProfileScreen } from '../screens/settings/ProfileScreen';

const Tab = createBottomTabNavigator();
const DashboardStack = createNativeStackNavigator();
const TransactionStack = createNativeStackNavigator();
const BudgetStack = createNativeStackNavigator();

function DashboardStackNav() {
  return (
    <DashboardStack.Navigator>
      <DashboardStack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
      <DashboardStack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
    </DashboardStack.Navigator>
  );
}

function TransactionStackNav() {
  return (
    <TransactionStack.Navigator>
      <TransactionStack.Screen name="TransactionList" component={TransactionListScreen} options={{ title: 'Transactions' }} />
      <TransactionStack.Screen name="AddTransaction" component={AddTransactionScreen} options={{ title: 'Add Transaction' }} />
      <TransactionStack.Screen name="EditTransaction" component={EditTransactionScreen} options={{ title: 'Edit Transaction' }} />
    </TransactionStack.Navigator>
  );
}

function BudgetStackNav() {
  return (
    <BudgetStack.Navigator>
      <BudgetStack.Screen name="BudgetList" component={BudgetScreen} options={{ title: 'Budgets' }} />
      <BudgetStack.Screen name="AddBudget" component={AddBudgetScreen} options={{ title: 'Add Budget' }} />
    </BudgetStack.Navigator>
  );
}

export function MainTabNavigator() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.neutralMed,
        tabBarStyle: {
          backgroundColor: isDark ? colors.cardDark : colors.white,
          borderTopColor: isDark ? '#374151' : '#E5E7EB',
          height: 60,
          paddingBottom: 8,
        },
        tabBarIcon: ({ color, size }) => {
          const iconMap: Record<string, string> = {
            Home: 'home',
            Transactions: 'list',
            Budget: 'pie-chart',
            Reports: 'bar-chart',
            Settings: 'settings-sharp',
          };
          return <Ionicons name={iconMap[route.name] as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={DashboardStackNav} />
      <Tab.Screen name="Transactions" component={TransactionStackNav} />
      <Tab.Screen name="Budget" component={BudgetStackNav} />
      <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
