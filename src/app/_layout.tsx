import "react-native-gesture-handler";

import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform } from "react-native";
import { Provider as ReduxProvider } from "react-redux";

import { AppAlertHost } from "@/components/ui/AppAlertHost";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { store } from "@/store";

SplashScreen.preventAutoHideAsync();

/**
 * Root navigator keeping startup lightweight by preloading fonts and auth/theme providers only.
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
      <AuthProvider>
        <ThemeProvider>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "slide_from_right",
            }}
          >
            <Stack.Screen
              name="(auth)/login"
              options={{
                gestureEnabled: false,
                headerBackVisible: false,
              }}
            />
          </Stack>
          <AppAlertHost />
        </ThemeProvider>
      </AuthProvider>
    </ReduxProvider>
  );
}
