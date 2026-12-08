import { Drawer } from "expo-router/drawer";
import { useEffect } from "react";
import { Image } from "react-native";

import { LowDataProvider } from "@/context/LowDataContext";
import { NetworkProvider } from "@/context/NetworkContext";
import { DatabaseProvider, useDatabase } from "@/db/database";
import { initializeCatalogue } from "@/services/catalogueService";
import { store } from "@/store";
import {
  setCatalogueError,
  setCatalogueLoading,
} from "@/store/slices/catalogueSlice";
import { colors } from "@/theme/colors";

/**
 * Initializes the local SQLite catalogue only when entering the Retailer section.
 */
function CatalogueInitializer() {
  const db = useDatabase();

  useEffect(() => {
    const initialize = async () => {
      store.dispatch(setCatalogueLoading(true));

      try {
        await initializeCatalogue(db);
      } catch (error) {
        console.error("Catalogue initialization failed:", error);
        store.dispatch(
          setCatalogueError(
            error instanceof Error
              ? error.message
              : "Could not load catalogue.",
          ),
        );
      } finally {
        store.dispatch(setCatalogueLoading(false));
      }
    };

    void initialize();
  }, [db]);

  return null;
}

export default function RetailerDrawerLayout() {
  return (
    <DatabaseProvider>
      <CatalogueInitializer />
      <NetworkProvider>
        <LowDataProvider>
          <Drawer
            screenOptions={{
              headerShown: true,
              headerTitle: () => (
                <Image
                  source={require("@/assets/images/marketlink/logo.png")}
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
        </LowDataProvider>
      </NetworkProvider>
    </DatabaseProvider>
  );
}
