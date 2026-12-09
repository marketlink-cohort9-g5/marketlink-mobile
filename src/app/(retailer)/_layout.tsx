import { Stack } from "expo-router";
import { useEffect } from "react";

import { LowDataProvider } from "@/context/LowDataContext";
import { NetworkProvider } from "@/context/NetworkContext";
import { RetailerProvider } from "@/context/RetailerContext";
import { DatabaseProvider, useDatabase } from "@/db/database";
import { initializeCatalogue } from "@/services/catalogueService";
import { store } from "@/store";
import {
  setCatalogueError,
  setCatalogueLoading,
} from "@/store/slices/catalogueSlice";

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

export default function RetailerRootLayout() {
  return (
    <DatabaseProvider>
      <CatalogueInitializer />
      <NetworkProvider>
        <LowDataProvider>
          <RetailerProvider>
            <Stack screenOptions={{ headerShown: false }} />
          </RetailerProvider>
        </LowDataProvider>
      </NetworkProvider>
    </DatabaseProvider>
  );
}
