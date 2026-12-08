import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

/**
 * Wholesaler account and settings tab matching Figma Wholesaler Account.
 */
export default function WholesalerAccountScreen() {
  const { signOut } = useAuth();
  const { profile, updateProfile, verificationStatus } = useWholesaler();

  const initials = profile.businessName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");

  const handleLogout = async () => {
    const performLogout = async () => {
      await signOut();
      router.replace("/(auth)/login");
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
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>Account</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.notificationButton}
          onPress={() =>
            Alert.alert("Notifications", "No unread wholesaler alerts.")
          }
        >
          <Ionicons
            name="notifications-outline"
            size={20}
            color={colors.text}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Stall Profile Header Card */}
        <View style={styles.card}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials || "ML"}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.businessName}>{profile.businessName}</Text>
              <Text style={styles.ownerName}>{profile.ownerName}</Text>
              <Text style={styles.locationText}>
                {profile.marketArea} • {profile.stallAddress}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.editProfileButton}
            onPress={() => router.push("/(wholesaler)/edit-profile")}
          >
            <Ionicons name="create-outline" size={18} color={colors.primary} />
            <Text style={styles.editProfileText}>Edit Shop Profile</Text>
          </TouchableOpacity>
        </View>

        {/* 2. Verification Status Card */}
        <View style={styles.card}>
          <View style={styles.verificationHeader}>
            <View style={styles.verificationCopy}>
              <Text style={styles.cardHeading}>Verification Status</Text>
              <Text style={styles.verificationSubtitle}>
                {verificationStatus === "approved"
                  ? `Verified Wholesaler • ID ${profile.wholesalerId}`
                  : `Current status: ${verificationStatus}`}
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.detailsPill}
              onPress={() => router.push("/(wholesaler)/verification-details")}
            >
              <Text style={styles.detailsPillText}>View Details</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. Account & Shop Settings List */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Account & Shop Settings</Text>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.settingRow}
            onPress={() =>
              router.push({
                pathname: "/(auth)/wholesaler-delivery",
                params: {
                  businessName: profile.businessName,
                  marketArea: profile.marketArea,
                },
              })
            }
          >
            <View style={styles.settingIcon}>
              <Ionicons name="time-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.settingCopy}>
              <Text style={styles.settingTitle}>
                Business Hours & Pickup Info
              </Text>
              <Text style={styles.settingSubtitle}>
                {profile.businessHours}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingCopy}>
              <Text style={styles.settingTitle}>Notification Preferences</Text>
              <Text style={styles.settingSubtitle}>
                Order alerts & price reminders
              </Text>
            </View>
            <Switch
              value={profile.notificationsEnabled}
              onValueChange={(value) =>
                updateProfile({ notificationsEnabled: value })
              }
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.settingRow}
            onPress={() => router.push("/(auth)/reset-pin")}
          >
            <View style={styles.settingIcon}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingCopy}>
              <Text style={styles.settingTitle}>Change 4-Digit PIN</Text>
              <Text style={styles.settingSubtitle}>
                Update your security sign-in PIN
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.settingRow}
            onPress={() =>
              Alert.alert(
                "Help & Support",
                "Contact MarketLink Wholesaler Support at support@marketlink.ng.",
              )
            }
          >
            <View style={styles.settingIcon}>
              <Ionicons
                name="help-circle-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingCopy}>
              <Text style={styles.settingTitle}>Help & Support</Text>
              <Text style={styles.settingSubtitle}>
                FAQs and support contact
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[styles.settingRow, styles.settingRowLast]}
            onPress={() => router.push("/(wholesaler)/pending-verification")}
          >
            <View style={styles.settingIcon}>
              <Ionicons
                name="flask-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingCopy}>
              <Text style={styles.settingTitle}>
                Simulate Verification States (Testing)
              </Text>
              <Text style={styles.settingSubtitle}>
                Preview pending, approved, more info, or rejected
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* 4. Log Out */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.logoutButton}
          onPress={() => void handleLogout()}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topBarTitle: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  businessName: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  ownerName: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.medium,
  },
  locationText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  editProfileButton: {
    height: 44,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  editProfileText: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  verificationHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  verificationCopy: {
    flex: 1,
    gap: 4,
  },
  cardHeading: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  verificationSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  detailsPill: {
    backgroundColor: colors.categorySurface,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: 8,
  },
  detailsPillText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  settingRowLast: {
    borderBottomWidth: 0,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.categorySurface,
    alignItems: "center",
    justifyContent: "center",
  },
  settingCopy: {
    flex: 1,
    gap: 2,
  },
  settingTitle: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  settingSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  logoutButton: {
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.error,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  logoutText: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.error,
  },
});
