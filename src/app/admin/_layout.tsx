import { Stack } from "expo-router";

import { AdminProvider } from "@/store/AdminContext";

/**
 * Root layout for all Admin flows (/admin/*), wrapping routes in AdminProvider.
 */
export default function AdminLayout() {
  return (
    <AdminProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AdminProvider>
  );
}
