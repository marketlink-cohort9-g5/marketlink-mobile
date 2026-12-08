import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { ContactSupportButton } from "@/components/wholesaler/ContactSupportButton";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

/**
 * Wholesaler verification status screen matching Figma Wholesaler Pending Verification.
 * Includes non-blocking simulation controls to preview approval, more-info, or rejection states.
 */
export default function WholesalerPendingVerificationScreen() {
  const { setVerificationStatus, profile } = useWholesaler();
  const { businessName, marketArea } = useLocalSearchParams<{
    businessName?: string;
    marketArea?: string;
  }>();

  const resolvedBusiness = businessName || profile.businessName;
  const resolvedMarket = marketArea || profile.marketArea;

  const handleSimulateApproved = () => {
    setVerificationStatus("approved");
    router.replace("/(wholesaler)/application-approved");
  };

  const handleSimulateMoreInfo = () => {
    setVerificationStatus("more_info");
    router.push({
      pathname: "/(wholesaler)/more-info",
      params: { businessName: resolvedBusiness },
    });
  };

  const handleSimulateRejected = () => {
    setVerificationStatus("rejected");
    router.push({
      pathname: "/(wholesaler)/application-rejected",
      params: { businessName: resolvedBusiness },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Application Header Card */}
        <View style={styles.headerCard}>
          <View style={styles.statusBar} />
          <Text style={styles.headerTitle}>Application Received</Text>
          <Text style={styles.headerSubtitle}>
            {resolvedBusiness}. {resolvedMarket}
          </Text>
        </View>

        {/* Under Review Status Banner */}
        <View style={styles.statusBanner}>
          <Text style={styles.statusLabel}>Status</Text>
          <Text style={styles.statusValue}>Under Review</Text>
          <Text style={styles.statusDescription}>
            Your store is not visible to retailers yet. We will notify you when
            it is approved.
          </Text>
        </View>

        {/* Verification Progress Checklist */}
        <View style={styles.card}>
          <View style={styles.stepRow}>
            <View style={styles.stepDoneCircle}>
              <Text style={styles.stepCheckmark}>✓</Text>
            </View>
            <Text style={styles.stepDoneText}>Details Submitted</Text>
          </View>

          <View style={styles.stepRow}>
            <View style={styles.stepActiveCircle} />
            <Text style={styles.stepActiveText}>Review by MarketLink</Text>
          </View>

          <View style={styles.stepRow}>
            <View style={styles.stepPendingCircle} />
            <Text style={styles.stepPendingText}>Store goes live</Text>
          </View>
        </View>

        {/* While You Wait Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>While you wait</Text>
          <Text style={styles.cardBody}>
            Add your products and prices now, so your store is ready the moment
            it is approved.
          </Text>
          <AppButton
            title="Add Products"
            variant="accent"
            style={styles.addProductsSpacing}
            onPress={() => router.push("/(wholesaler)/add-product")}
          />
        </View>

        {/* More Information Notice (tappable to view More Info Needed state) */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.card}
          onPress={handleSimulateMoreInfo}
        >
          <Text style={styles.infoNoticeText}>
            If we need more information, we will message you here. For example:
            a clearer photo of your shop.
          </Text>
        </TouchableOpacity>

        {/* Non-blocking QA Simulation Controls until backend review API is connected */}
        <View style={styles.simulateCard}>
          <Text style={styles.simulateBadge}>TESTING MODE (NO BACKEND)</Text>
          <Text style={styles.simulateTitle}>Simulate Verification Outcome</Text>
          <Text style={styles.simulateBody}>
            Skip waiting for admin review while backend is not connected:
          </Text>

          <View style={styles.simulateButtons}>
            <AppButton
              title="Simulate Approved"
              size="sm"
              onPress={handleSimulateApproved}
            />
            <AppButton
              title="Simulate More Info Needed"
              variant="outline"
              size="sm"
              onPress={handleSimulateMoreInfo}
            />
            <AppButton
              title="Simulate Not Approved"
              variant="secondary"
              size="sm"
              onPress={handleSimulateRejected}
            />
          </View>
        </View>

        <ContactSupportButton />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.xl,
    gap: spacing.lg,
  },
  headerCard: {
    width: "100%",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  statusBar: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginBottom: spacing.xs,
  },
  headerTitle: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
  },
  statusBanner: {
    width: "100%",
    backgroundColor: colors.warningLight,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  statusLabel: {
    fontSize: typography.fontSize.body,
    color: colors.warning,
  },
  statusValue: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.warning,
  },
  statusDescription: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  card: {
    width: "100%",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  stepDoneCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCheckmark: {
    color: colors.white,
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.bold,
  },
  stepActiveCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: colors.warning,
    backgroundColor: colors.white,
  },
  stepPendingCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  stepDoneText: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  stepActiveText: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  stepPendingText: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
  },
  cardTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  cardBody: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  addProductsSpacing: {
    marginTop: spacing.xs,
  },
  infoNoticeText: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  simulateCard: {
    width: "100%",
    backgroundColor: colors.categorySurface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderStyle: "dashed",
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  simulateBadge: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    letterSpacing: 0.6,
  },
  simulateTitle: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  simulateBody: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  simulateButtons: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
