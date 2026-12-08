import { Stack } from "expo-router";

import { WholesalerProvider } from "@/context/WholesalerContext";

/**
 * Layout wrapper for wholesaler verification, dashboard tabs, product, and order screens.
 */
export default function WholesalerLayout() {
  return (
    <WholesalerProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </WholesalerProvider>
  );
}
