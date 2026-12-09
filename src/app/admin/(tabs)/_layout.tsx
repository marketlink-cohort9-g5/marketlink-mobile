import {
  Ionicons,
  type IoniconsIconName,
} from "@react-native-vector-icons/ionicons/static";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/theme/colors";

function tabIcon(active: IoniconsIconName, inactive: IoniconsIconName) {
  return function TabIcon({ focused }: { focused: boolean }) {
    return (
      <Ionicons
        name={focused ? active : inactive}
        size={22}
        color={focused ? colors.primary : colors.textSecondary}
      />
    );
  };
}

export default function AdminTabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          height: 58 + Math.max(insets.bottom, 8),
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 6,
          backgroundColor: colors.white,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Dashboard", tabBarIcon: tabIcon("home", "home-outline") }} />
      <Tabs.Screen name="business" options={{ title: "Business", tabBarIcon: tabIcon("briefcase", "briefcase-outline") }} />
      <Tabs.Screen name="catalogue" options={{ title: "Catalogue", tabBarIcon: tabIcon("grid", "grid-outline") }} />
      <Tabs.Screen name="dispute" options={{ title: "Disputes", tabBarIcon: tabIcon("chatbubbles", "chatbubbles-outline") }} />
      <Tabs.Screen name="analytics" options={{ title: "Analytics", tabBarIcon: tabIcon("stats-chart", "stats-chart-outline") }} />
    </Tabs>
  );
}
