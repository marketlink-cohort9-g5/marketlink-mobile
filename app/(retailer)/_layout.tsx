import { Drawer } from "expo-router/drawer";
import { Image } from "react-native";
import { colors } from "../../src/theme/colors";

export default function RetailerDrawerLayout() {
  return (
    <Drawer
      screenOptions={{
        headerShown: true,
        headerTitle: () => (
          <Image
            source={require("../../assets/images/marketlink/logo.png")}
            style={{ width: 135, height: 40 }}
            resizeMode="contain"
          />
        ),
        headerTitleAlign: "left",
        headerStyle: {
          backgroundColor: colors.white,
        },
        headerTintColor: colors.primary,
        drawerStyle: {
          backgroundColor: colors.background,
          width: 280,
        },
        drawerActiveTintColor: colors.primary,
        drawerActiveBackgroundColor: colors.primaryLight,
        drawerInactiveTintColor: colors.textSecondary,
        drawerLabelStyle: {
          fontSize: 15,
          fontWeight: "600",
        },
      }}
    >
      <Drawer.Screen
        name="(tabs)"
        options={{
          title: "Home",
          drawerLabel: "Home",
        }}
      />

      <Drawer.Screen
        name="orders"
        options={{
          title: "My Orders",
          drawerLabel: "My Orders",
        }}
      />

      <Drawer.Screen
        name="saved"
        options={{
          title: "Saved Items",
          drawerLabel: "Saved Items",
        }}
      />

      <Drawer.Screen
        name="profile"
        options={{
          title: "My Profile",
          drawerLabel: "My Profile",
        }}
      />

      <Drawer.Screen
        name="settings"
        options={{
          title: "Settings",
          drawerLabel: "Settings",
        }}
      />

      <Drawer.Screen
        name="help"
        options={{
          title: "Help & Support",
          drawerLabel: "Help & Support",
        }}
      />

      <Drawer.Screen
        name="product/[id]"
        options={{
          title: "Product Details",
          drawerItemStyle: {
            display: "none",
          },
        }}
      />
    </Drawer>
  );
}
