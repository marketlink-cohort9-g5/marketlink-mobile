import "react-native-gesture-handler";

import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform } from "react-native";
import { Provider as ReduxProvider } from "react-redux";

import { AuthProvider } from "@/context/AuthContext";
import { LowDataProvider } from "@/context/LowDataContext";
import { NetworkProvider } from "@/context/NetworkContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { DatabaseProvider, useDatabase } from "@/db/database";
import { initializeCatalogue } from "@/services/catalogueService";
import { store } from "@/store";
import {
  setCatalogueError,
  setCatalogueLoading,
} from "@/store/slices/catalogueSlice";

SplashScreen.preventAutoHideAsync();

/**
 * Initializes the local SQLite catalogue once the database context is ready.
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

/**
 * Root navigator preloading vector icon fonts and wrapping the app in global providers.
 */
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Ionicons: require("@react-native-vector-icons/ionicons/fonts/Ionicons.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (Platform.OS !== "web" && !fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ReduxProvider store={store}>
      <DatabaseProvider>
        <CatalogueInitializer />

        <AuthProvider>
          <NetworkProvider>
            <LowDataProvider>
              <ThemeProvider>
                <StatusBar style="dark" />
                <Stack
                  screenOptions={{
                    headerShown: false,
                    animation: "slide_from_right",
                  }}
                />
              </ThemeProvider>
            </LowDataProvider>
          </NetworkProvider>
        </AuthProvider>
      </DatabaseProvider>
    </ReduxProvider>
  );
}
