import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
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
import { resetToRoute } from "@/utils/navigation";

/**
 * Wholesaler account and settings tab matching Figma Wholesaler Account.
 */
export default function WholesalerAccountScreen() {
  const { signOut } = useAuth();
  const { profile, updateProfile, verificationStatus } = useWholesaler();
  const isApproved = verificationStatus === "approved";

  const initials = profile.businessName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");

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
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Top Bar: MarketLink Logo + Verified Badge + Notification Bell */}
      <View style={styles.topBar}>
        <Image
          source={require("@/assets/images/marketlink/logo.png")}
          style={styles.headerLogo}
          resizeMode="contain"
        />

        <View style={styles.topBarRight}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.verifiedBadgeTop}
            onPress={() => router.push("/(wholesaler)/verification-details")}
          >
            <Ionicons name="checkmark-circle" size={12} color="#004f35" />
            <Text style={styles.verifiedBadgeTopText}>
              {isApproved
                ? "Verified Wholesaler"
                : verificationStatus.toUpperCase()}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.notificationButton}
            onPress={() =>
              Alert.alert("Notifications", "No unread wholesaler alerts.")
            }
          >
            <Ionicons
              name="notifications-outline"
              size={18}
              color={colors.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageTitleRow}>
          <Text style={styles.pageTitle}>Account</Text>
          <Text style={styles.wholesalerIdLabel}>
            Wholesaler ID: {profile.wholesalerId}
          </Text>
        </View>

        {/* 1. Stall Profile Header Card */}
        <View style={styles.card}>
          <View style={styles.profileRow}>
            <View style={styles.avatarWrap}>
              {profile.avatarUri ? (
                <Image
                  source={{ uri: profile.avatarUri }}
                  style={styles.avatarImage}
                />
              ) : (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials || "ML"}</Text>
                </View>
              )}
              <View style={styles.avatarVerifyDot}>
                <Ionicons name="checkmark" size={10} color={colors.white} />
              </View>
            </View>

            <View style={styles.profileInfo}>
              <Text style={styles.businessName}>{profile.businessName}</Text>
              <Text style={styles.ownerName}>{profile.ownerName}</Text>
            </View>
          </View>

          <View style={styles.contactMetaList}>
            <View style={styles.contactMetaRow}>
              <Ionicons
                name="location-outline"
                size={14}
                color={colors.textSecondary}
              />
              <Text style={styles.locationText}>
                {profile.marketArea} • {profile.stallAddress}
              </Text>
            </View>
            <View style={styles.contactMetaRow}>
              <Ionicons
                name="call-outline"
                size={14}
                color={colors.textSecondary}
              />
              <Text style={styles.locationText}>{profile.phone}</Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.editProfileButton}
            onPress={() => router.push("/(wholesaler)/edit-profile")}
          >
            <Ionicons name="create-outline" size={16} color={colors.primary} />
            <Text style={styles.editProfileText}>Edit Shop Profile</Text>
          </TouchableOpacity>
        </View>

        {/* 2. Verified Wholesaler Card */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.verifiedCard}
          onPress={() => router.push("/(wholesaler)/verification-details")}
        >
          <View style={styles.verifiedCardRow}>
            <View style={styles.verifiedShield}>
              <Ionicons name="shield-checkmark" size={18} color="#004f35" />
            </View>
            <View style={styles.verificationCopy}>
              <View style={styles.verifiedTitleRow}>
                <Text style={styles.verifiedHeading}>
                  {isApproved
                    ? "Verified Wholesaler"
                    : `Status: ${verificationStatus.toUpperCase()}`}
                </Text>
                {isApproved ? (
                  <Ionicons name="checkmark-circle" size={14} color="#004f35" />
                ) : null}
              </View>
              <Text style={styles.verificationSubtitle}>
                Your stall is verified and visible to retailers.
              </Text>
            </View>
          </View>

          <Text style={styles.viewVerificationLink}>
            View Verification Details ›
          </Text>
        </TouchableOpacity>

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
              <Ionicons name="time-outline" size={19} color={colors.primary} />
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

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.settingRow}
            onPress={() => {
              const next = !profile.notificationsEnabled;
              updateProfile({ notificationsEnabled: next });
              Alert.alert(
                "Notification Preferences",
                next
                  ? "Order alerts via SMS & WhatsApp enabled."
                  : "Order alerts muted.",
              );
            }}
          >
            <View style={styles.settingIcon}>
              <Ionicons
                name="notifications-outline"
                size={19}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingCopy}>
              <Text style={styles.settingTitle}>Notification Preferences</Text>
              <Text style={styles.settingSubtitle}>
                Order alerts via SMS & WhatsApp{" "}
                {profile.notificationsEnabled ? "(On)" : "(Off)"}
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
            onPress={() => router.push("/(auth)/reset-pin")}
          >
            <View style={styles.settingIcon}>
              <Ionicons
                name="lock-closed-outline"
                size={19}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingCopy}>
              <Text style={styles.settingTitle}>Change 4-Digit PIN</Text>
              <Text style={styles.settingSubtitle}>
                Update your account security PIN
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
            onPress={() =>
              Alert.alert(
                "Help & Support",
                "Call or WhatsApp MarketLink Support at support@marketlink.ng.",
              )
            }
          >
            <View style={styles.settingIcon}>
              <Ionicons
                name="help-circle-outline"
                size={19}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingCopy}>
              <Text style={styles.settingTitle}>Help & Support</Text>
              <Text style={styles.settingSubtitle}>
                Call / WhatsApp MarketLink Support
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
          <Ionicons name="log-out-outline" size={18} color={colors.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        {/* Compact Testing Trigger */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.tinyTestPill}
          onPress={() => router.push("/(wholesaler)/pending-verification")}
        >
          <Ionicons name="flask-outline" size={11} color={colors.primary} />
          <Text style={styles.tinyTestText}>Test Verification States</Text>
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
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLogo: {
    width: 110,
    height: 32,
  },
  topBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  verifiedBadgeTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#d1fae5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedBadgeTopText: {
    fontSize: 10.5,
    fontWeight: typography.fontWeight.semiBold,
    color: "#004f35",
  },
  notificationButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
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
    gap: spacing.md,
  },
  pageTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  wholesalerIdLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.medium,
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
  avatarWrap: {
    position: "relative",
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: 54,
    height: 54,
    borderRadius: 10,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  avatarVerifyDot: {
    position: "absolute",
    right: -4,
    bottom: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accent,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  businessName: {
    fontSize: 17,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  ownerName: {
    fontSize: 13.5,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.medium,
  },
  contactMetaList: {
    gap: 5,
  },
  contactMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationText: {
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  editProfileButton: {
    height: 42,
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
    fontSize: 13.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  verifiedCard: {
    backgroundColor: "#ecfdf5",
    borderWidth: 1,
    borderColor: "#6ee7b7",
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  verifiedCardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  verifiedShield: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: "#d1fae5",
    alignItems: "center",
    justifyContent: "center",
  },
  verificationCopy: {
    flex: 1,
    gap: 2,
  },
  verifiedTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  verifiedHeading: {
    fontSize: 14.5,
    fontWeight: typography.fontWeight.bold,
    color: "#004f35",
  },
  verificationSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  viewVerificationLink: {
    fontSize: 12.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
    textAlign: "right",
    marginTop: 2,
  },
  cardHeading: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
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
    fontSize: 13.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  settingSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  logoutButton: {
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#fca5a5",
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.error,
  },
  tinyTestPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    backgroundColor: colors.primaryLight,
  },
  tinyTestText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
});
