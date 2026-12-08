import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { BackButton } from "@/components/ui/BackButton";
import { ContactSupportButton } from "@/components/wholesaler/ContactSupportButton";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

/**
 * Wholesaler rejection status screen matching Figma Wholesaler Application Not Approved.
 */
export default function WholesalerApplicationRejectedScreen() {
  const { profile, setVerificationStatus } = useWholesaler();
  const { businessName } = useLocalSearchParams<{ businessName?: string }>();
  const resolvedBusiness = businessName || profile.businessName;

  const handleUpdateDetails = () => {
    setVerificationStatus("pending");
    router.replace("/(auth)/wholesaler-business");
  };

  const handleSimulateApprove = () => {
    setVerificationStatus("approved");
    router.replace("/(wholesaler)/application-approved");
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <BackButton label="Account" />

        <View style={styles.card}>
          <Text style={styles.headerTitle}>Application Status</Text>
          <Text style={styles.headerSubtitle}>{resolvedBusiness}.</Text>
        </View>

        <View style={styles.statusBanner}>
          <Text style={styles.statusLabel}>Status</Text>
          <Text style={styles.statusValue}>Application not approved</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Message from MarketLink</Text>
          <Text style={styles.cardBody}>
            We could not confirm that the shop address belongs to your business.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardBody}>
            You can correct your details and apply again. Your products are
            saved.
          </Text>
        </View>

        <View style={styles.simulateCard}>
          <Text style={styles.simulateBadge}>TESTING MODE (NO BACKEND)</Text>
          <AppButton
            title="Simulate Re-Approval"
            size="sm"
            variant="outline"
            onPress={handleSimulateApprove}
          />
        </View>

        <View style={styles.bottomActions}>
          <AppButton
            title="Update details and apply again"
            variant="accent"
            onPress={handleUpdateDetails}
          />

          <ContactSupportButton />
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
  card: {
    width: "100%",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.body,
    color: colors.text,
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
  cardTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  cardBody: {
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
    padding: spacing.md,
    gap: spacing.sm,
  },
  simulateBadge: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    letterSpacing: 0.6,
  },
  bottomActions: {
    width: "100%",
    gap: spacing.md,
    marginTop: "auto",
    paddingTop: spacing.md,
  },
});
