import {
  Ionicons,
  type IoniconsIconName,
} from "@react-native-vector-icons/ionicons/static";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/theme/colors";

function renderWholesalerTabIcon(
  activeName: IoniconsIconName,
  inactiveName: IoniconsIconName,
) {
  return function TabBarIcon({ focused }: { focused: boolean }) {
    return (
      <Ionicons
        name={focused ? activeName : inactiveName}
        size={22}
        color={focused ? colors.primary : colors.textSecondary}
      />
    );
  };
}

/**
 * Wholesaler bottom tab navigator matching Figma (Home, Search, Orders, Profile).
 */
export default function WholesalerTabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          height: 58 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 6,
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: renderWholesalerTabIcon("home", "home-outline"),
        }}
      />

      <Tabs.Screen
        name="products"
        options={{
          title: "Search",
          tabBarIcon: renderWholesalerTabIcon("search", "search-outline"),
        }}
      />

      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
          tabBarIcon: renderWholesalerTabIcon("receipt", "receipt-outline"),
        }}
      />

      <Tabs.Screen
        name="account"
        options={{
          title: "Profile",
          tabBarIcon: renderWholesalerTabIcon("person", "person-outline"),
        }}
      />
    </Tabs>
  );
}
