import {
  Ionicons,
  type IoniconsIconName,
} from "@react-native-vector-icons/ionicons/static";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

import { selectCartItemCount } from "@/store/slices/cartSlice";
import { colors } from "@/theme/colors";

function tabIcon(active: IoniconsIconName, inactive: IoniconsIconName) {
  return function TabIcon({ focused }: { focused: boolean }) {
    return (
      <Ionicons
        name={focused ? active : inactive}
        size={21}
        color={focused ? colors.primary : colors.textSecondary}
      />
    );
  };
}

/**
 * Retailer bottom tab navigator matching Figma Retailer screens:
 * Discover, Compare, Cart, Orders, Profile.
 */
export default function RetailerTabsLayout() {
  const insets = useSafeAreaInsets();
  const cartCount = useSelector(selectCartItemCount);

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
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Discover",
          tabBarIcon: tabIcon("compass", "compass-outline"),
        }}
      />

      <Tabs.Screen
        name="categories"
        options={{
          title: "Compare",
          tabBarIcon: tabIcon("swap-horizontal", "swap-horizontal-outline"),
        }}
      />

      <Tabs.Screen
        name="cart"
        options={{
          title: "Cart",
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.accent,
            color: colors.white,
            fontSize: 10,
            fontWeight: "700",
          },
          tabBarIcon: tabIcon("cart", "cart-outline"),
        }}
      />

      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
          tabBarIcon: tabIcon("cube", "cube-outline"),
        }}
      />

      <Tabs.Screen
        name="account"
        options={{
          title: "Profile",
          tabBarIcon: tabIcon("person", "person-outline"),
        }}
      />

      <Tabs.Screen
        name="search"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="saved"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
