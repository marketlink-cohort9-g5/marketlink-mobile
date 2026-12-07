import "react-native-gesture-handler";

import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Provider as ReduxProvider } from "react-redux";

import { DatabaseProvider, useDatabase } from "../src/db/database";
import { store } from "../src/store";
import { AuthProvider } from "../src/context/AuthContext";
import { LowDataProvider } from "../src/context/LowDataContext";
import { NetworkProvider } from "../src/context/NetworkContext";
import { ThemeProvider } from "../src/context/ThemeContext";

import { initializeCatalogue } from "../src/services/catalogueService";
import {
  setCatalogueLoading,
  setCatalogueError,
} from "../src/store/slices/catalogueSlice";

// Initializes the local catalogue when the database is ready
function CatalogueInitializer() {
  const db = useDatabase();

  useEffect(() => {
    const initialize = async () => {
      store.dispatch(setCatalogueLoading(true));

      try {
        await initializeCatalogue(db);
        console.log("MarketLink catalogue loaded successfully.");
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

export default function RootLayout() {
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
