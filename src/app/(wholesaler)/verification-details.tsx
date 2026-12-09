import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/ui/BackButton";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";

/**
 * Wholesaler verification record and stall profile overview matching Figma Verification Details.
 */
export default function WholesalerVerificationDetailsScreen() {
  const { profile, verificationStatus, setVerificationStatus } = useWholesaler();
  const isApproved = verificationStatus === "approved";

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <BackButton label="Back" />
        <Text style={styles.topBarTitle}>Verification Details</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner Card */}
        <View style={styles.card}>
          <View style={styles.bannerHeader}>
            <View style={styles.bannerTitleRow}>
              <View style={styles.verifiedIconBox}>
                <Ionicons
                  name="shield-checkmark"
                  size={22}
                  color="#004f35"
                />
              </View>
              <Text style={styles.bannerHeading}>
                {isApproved ? "Verified Wholesaler" : "Wholesaler Account"}
              </Text>
            </View>

            <View style={styles.activePill}>
              <View style={styles.activeDot} />
              <Text style={styles.activePillText}>
                {isApproved ? "Active" : verificationStatus.toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={styles.bannerDescription}>
            Your stall has been reviewed and approved by MarketLink Admin.
            Retailers can discover and place orders with your stall.
          </Text>

          <View style={styles.metaDivider} />
          <Text style={styles.metaText}>
            Approved on {profile.approvedDate} • Wholesaler ID:{" "}
            {profile.wholesalerId}
          </Text>
        </View>

        {/* Verified Stall Details Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Verified Stall Details</Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Business / Stall Name</Text>
            <Text style={styles.detailValue}>{profile.businessName}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Owner Full Name</Text>
            <Text style={styles.detailValue}>{profile.ownerName}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Market Location</Text>
            <Text style={styles.detailValue}>{profile.marketArea}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Line / Block & Shop Number</Text>
            <Text style={styles.detailValue}>{profile.stallAddress}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Phone Number</Text>
            <Text style={styles.detailValue}>{profile.phone}</Text>
          </View>

          <View style={styles.detailColumn}>
            <Text style={styles.detailLabel}>Primary Categories</Text>
            <Text style={styles.detailValueLeft}>{profile.categories}</Text>
          </View>
        </View>

        {/* Verification Record Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Verification Record</Text>

          <View style={styles.recordItem}>
            <Ionicons name="checkmark-circle" size={20} color="#004f35" />
            <View style={styles.recordCopy}>
              <Text style={styles.recordTitle}>
                Business / Stall Registration
              </Text>
              <Text style={styles.recordStatus}>Verified by Admin</Text>
            </View>
          </View>

          <View style={styles.recordItem}>
            <Ionicons name="checkmark-circle" size={20} color="#004f35" />
            <View style={styles.recordCopy}>
              <Text style={styles.recordTitle}>
                Owner Identity & Phone ({profile.phone})
              </Text>
              <Text style={styles.recordStatus}>Verified</Text>
            </View>
          </View>

          <View style={styles.recordItem}>
            <Ionicons name="checkmark-circle" size={20} color="#004f35" />
            <View style={styles.recordCopy}>
              <Text style={styles.recordTitle}>
                Market Stall Location ({profile.stallAddress})
              </Text>
              <Text style={styles.recordStatus}>Confirmed</Text>
            </View>
          </View>
        </View>

        {/* Support & Updates Card */}
        <View style={styles.card}>
          <View style={styles.noticeBox}>
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.noticeText}>
              Need to update your stall name, location, or phone number? Editing
              key details may require a quick admin re-verification.
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.editProfileButton}
            onPress={() => router.push("/(wholesaler)/edit-profile")}
          >
            <Ionicons name="create-outline" size={18} color={colors.primary} />
            <Text style={styles.editProfileText}>Edit Shop Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.supportLinkButton}
            onPress={() =>
              AppAlert.alert(
                "MarketLink Support",
                "Reach Wholesaler Verification Support at support@marketlink.ng.",
              )
            }
          >
            <Ionicons
              name="headset-outline"
              size={18}
              color={colors.textSecondary}
            />
            <Text style={styles.supportLinkText}>
              Contact MarketLink Support
            </Text>
          </TouchableOpacity>

          {!isApproved ? (
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.simulateButton}
              onPress={() => setVerificationStatus("approved")}
            >
              <Text style={styles.simulateButtonText}>Simulate Active</Text>
            </TouchableOpacity>
          ) : null}
        </View>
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
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  topBarSpacer: {
    width: 60,
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.lg,
  },
  card: {
    width: "100%",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  bannerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  bannerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  verifiedIconBox: {
    width: 38,
    height: 38,
    borderRadius: 6,
    backgroundColor: "rgba(133, 248, 196, 0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  bannerHeading: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
    flexShrink: 1,
  },
  activePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "rgba(133, 248, 196, 0.5)",
    borderWidth: 1,
    borderColor: "#68dba9",
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#004f35",
  },
  activePillText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: "#004f35",
  },
  bannerDescription: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  metaDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginTop: spacing.xs,
  },
  metaText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  cardHeading: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
    gap: spacing.md,
  },
  detailColumn: {
    paddingTop: spacing.sm,
    gap: 4,
  },
  detailLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    flex: 1,
  },
  detailValue: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
    textAlign: "right",
  },
  detailValueLeft: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  recordItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: colors.categorySurface,
    padding: spacing.md,
    borderRadius: 6,
  },
  recordCopy: {
    flex: 1,
    gap: 2,
  },
  recordTitle: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  recordStatus: {
    fontSize: 12,
    color: "#004f35",
  },
  noticeBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: colors.categorySurface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    padding: spacing.md,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  editProfileButton: {
    height: 44,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  editProfileText: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  supportLinkButton: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  supportLinkText: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  simulateButton: {
    alignSelf: "center",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    backgroundColor: colors.primaryLight,
    alignItems: "center",
  },
  simulateButtonText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
});
