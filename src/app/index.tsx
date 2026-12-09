import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { useAuth } from "@/context/AuthContext";
import { colors } from "@/theme/colors";

/**
 * Entry route directing authenticated users to their role dashboard or Welcome screen.
 */
export default function Index() {
  const { user, isAuthenticated, isReturningUser, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Redirect href={isReturningUser ? "/(auth)/login" : "/(auth)/welcome"} />
    );
  }

  if (user.role === "retailer") {
    return <Redirect href="/(retailer)/(tabs)/home" />;
  }

  if (user.role === "wholesaler") {
    return (
      <Redirect
        href={
          user.isVerified
            ? "/(wholesaler)/(tabs)/home"
            : "/(wholesaler)/pending-verification"
        }
      />
    );
  }

  return (
    <Redirect href={isReturningUser ? "/(auth)/login" : "/(auth)/welcome"} />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
  },
});
