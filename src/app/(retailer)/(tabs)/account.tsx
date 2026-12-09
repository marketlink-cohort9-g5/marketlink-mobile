import { router } from "expo-router";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useAuth } from "@/context/AuthContext";
import { colors } from "@/theme/colors";
import { resetToRoute } from "@/utils/navigation";

export default function AccountScreen() {
  const { user, signOut } = useAuth();

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ML";

  const handleLogout = async () => {
    const performLogout = async () => {
      await signOut();
      resetToRoute("/(auth)/login");
    };

    if (Platform.OS === "web") {
      await performLogout();
      return;
    }

    Alert.alert("Log Out", "Are you sure you want to log out of MarketLink?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: () => void performLogout(),
      },
    ]);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.heading}>My Account</Text>
      <Text style={styles.subtitle}>Manage your MarketLink account.</Text>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>
            {user?.name ?? "Welcome to MarketLink"}
          </Text>

          <Text style={styles.profilePhone}>
            {user?.phone ?? "Phone number unavailable"}
          </Text>
          <Text style={styles.profileEmail}>
            {user?.email ?? "Email not provided"}
          </Text>
        </View>
      </View>

      <View style={styles.menuSection}>
        <Text style={styles.sectionTitle}>My Account</Text>

        <Pressable
          style={styles.menuItem}
          onPress={() => router.push("/(retailer)/profile")}
        >
          <Text style={styles.menuIcon}>👤</Text>
          <Text style={styles.menuText}>Edit Profile</Text>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>

        <Pressable
          style={styles.menuItem}
          onPress={() => router.push("/(retailer)/orders")}
        >
          <Text style={styles.menuIcon}>📦</Text>
          <Text style={styles.menuText}>My Orders</Text>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>

        <Pressable
          style={styles.menuItem}
          onPress={() => router.push("/(retailer)/saved")}
        >
          <Text style={styles.menuIcon}>♡</Text>
          <Text style={styles.menuText}>Saved Products</Text>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>

        <Pressable
          style={styles.menuItem}
          onPress={() => router.push("/(retailer)/settings")}
        >
          <Text style={styles.menuIcon}>⚙️</Text>
          <Text style={styles.menuText}>Settings</Text>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>

        <Pressable
          style={styles.menuItem}
          onPress={() => router.push("/(retailer)/help")}
        >
          <Text style={styles.menuIcon}>❓</Text>
          <Text style={styles.menuText}>Help & Support</Text>
          <Text style={styles.menuArrow}>›</Text>
        </Pressable>
      </View>

      <Pressable style={styles.logoutButton} onPress={() => void handleLogout()}>
        <Text style={styles.logoutText}>Log Out</Text>
      </Pressable>

      <Text style={styles.version}>
        MarketLink · Bringing the market to you in one tap.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 18,
  },

  heading: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },

  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: -12,
  },

  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },

  avatar: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    fontSize: 23,
    fontWeight: "700",
    color: colors.primary,
  },

  profileInfo: {
    flex: 1,
    gap: 5,
  },

  profileName: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
  },

  profilePhone: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  profileEmail: {
    fontSize: 12,
    color: colors.textLight,
  },

  menuSection: {
    gap: 12,
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },

  logoutButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginTop: 10,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.error,
  },

  version: {
    fontSize: 11,
    color: colors.textLight,
    textAlign: "center",
    marginTop: 10,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 15,
    gap: 12,
  },

  menuIcon: {
    fontSize: 20,
    width: 28,
    textAlign: "center",
  },

  menuText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },

  menuArrow: {
    fontSize: 24,
    color: colors.textSecondary,
  },
});
