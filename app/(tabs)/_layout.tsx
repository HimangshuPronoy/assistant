// Tab Layout - Custom Pill Navigation (Cal AI Style)
import React from 'react';
import { Tabs, router } from 'expo-router';
import { View, Text, StyleSheet, Platform, TouchableOpacity, ActionSheetIOS, Alert } from 'react-native';
import { Colors, Spacing, Shadows } from '../../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';

// The floating Custom Tab Bar
const CustomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  // Filter out any tabs we don't want in the main pill (like fitness or the invisible ones)
  const visibleRoutes = state.routes.filter(
    route => !['assistant', 'fitness'].includes(route.name)
  );

  return (
    <View style={styles.tabContainer}>
      {/* Main White Pill */}
      <View style={[styles.pill, Shadows.md]}>
        {visibleRoutes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;

          const isFocused = state.index === state.routes.findIndex(r => r.key === route.key);

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          // Icon mapping
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';
          if (route.name === 'home') iconName = isFocused ? 'home' : 'home-outline';
          if (route.name === 'health') iconName = isFocused ? 'bar-chart' : 'bar-chart-outline'; // "Progress" equivalent
          if (route.name === 'groups') iconName = isFocused ? 'people' : 'people-outline';
          if (route.name === 'profile') iconName = isFocused ? 'person' : 'person-outline';

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              style={styles.tabItem}
            >
              <View style={[styles.iconContainer, isFocused && styles.activeIconContainer]}>
                <Ionicons 
                  name={iconName} 
                  size={20} 
                  color={isFocused ? Colors.primary : Colors.textSecondary} 
                />
              </View>
              <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
                {String(label)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Floating Action Button (Black Plus) */}
      <TouchableOpacity 
        style={[styles.fab, Shadows.lg]} 
        onPress={() => {
          const options = ['Log Water', 'Log Meal', 'Log Workout', 'Log Mood', 'Log Sleep', 'AI Briefing', 'Cancel'];
          const cancelIndex = options.length - 1;
          
          if (Platform.OS === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
              { options, cancelButtonIndex: cancelIndex, title: 'Quick Log' },
              (index) => {
                const routes = [
                  '/modals/water-intake',
                  '/modals/meal-checkin',
                  '/modals/workout-log',
                  '/modals/mood-checkin',
                  '/modals/sleep-log',
                  '/modals/ai-briefing',
                ];
                if (index < routes.length) router.push(routes[index] as any);
              }
            );
          } else {
            Alert.alert('Quick Log', 'What would you like to log?', [
              { text: 'Water', onPress: () => router.push('/modals/water-intake') },
              { text: 'Meal', onPress: () => router.push('/modals/meal-checkin') },
              { text: 'Workout', onPress: () => router.push('/modals/workout-log') },
              { text: 'AI Briefing', onPress: () => router.push('/modals/ai-briefing') },
              { text: 'Cancel', style: 'cancel' },
            ]);
          }
        }}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={props => <CustomTabBar {...props} />}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="health" options={{ title: 'Progress' }} />
      <Tabs.Screen name="groups" options={{ title: 'Groups' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
      
      {/* Hidden legacy screens */}
      <Tabs.Screen name="assistant" options={{ href: null }} />
      <Tabs.Screen name="fitness" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 34 : 24,
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  pill: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 30, // Extremely rounded pill
    height: 64,
    paddingHorizontal: Spacing.sm,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary, // True Black
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIconContainer: {
    backgroundColor: Colors.surfaceLight, // Subtle gray background for active tab icon
  },
  tabLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  tabLabelActive: {
    color: Colors.text,
    fontWeight: '700',
  },
});
