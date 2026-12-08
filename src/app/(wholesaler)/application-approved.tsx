import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

/**
 * Wholesaler approval confirmation screen matching Figma Wholesaler Application Approved.
 */
export default function WholesalerApplicationApprovedScreen() {
  const { profile, products } = useWholesaler();
  const hasProducts = products.some((item) => !item.isDraft);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topSection}>
          <View style={styles.checkBadge}>
            <Ionicons name="checkmark" size={44} color={colors.white} />
          </View>

          <Text style={styles.title}>Your Store is Approved</Text>

          <Text style={styles.subtitle}>
            {profile.businessName} is ready. Retailers near {profile.marketArea}{" "}
            will see it once you list products.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Get ready for your first order</Text>

          <View style={styles.checkRow}>
            <View style={styles.circleDone}>
              <Ionicons name="checkmark" size={16} color={colors.white} />
            </View>
            <Text style={styles.stepActiveText}>Business details approved</Text>
          </View>

          <View style={styles.checkRow}>
            <View style={hasProducts ? styles.circleDone : styles.circleTodo}>
              {hasProducts ? (
                <Ionicons name="checkmark" size={16} color={colors.white} />
              ) : null}
            </View>
            <Text
              style={hasProducts ? styles.stepActiveText : styles.stepTodoText}
            >
              Add your products and prices
            </Text>
          </View>

          <View style={styles.checkRow}>
            <View style={styles.circleTodo} />
            <Text style={styles.stepTodoText}>Keep stock up to date</Text>
          </View>
        </View>

        <View style={styles.bottomActions}>
          <AppButton
            title="Add Products"
            variant="accent"
            onPress={() => router.push("/(wholesaler)/add-product")}
          />

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.outlinePill}
            onPress={() => router.replace("/(wholesaler)/(tabs)/home")}
          >
            <Text style={styles.outlinePillText}>
              Go to Wholesaler Dashboard
            </Text>
          </TouchableOpacity>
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
    gap: spacing.xl,
    justifyContent: "space-between",
  },
  topSection: {
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  checkBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 26,
  },
  card: {
    width: "100%",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  cardTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  circleDone: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  circleTodo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.textSecondary,
    backgroundColor: colors.white,
  },
  stepActiveText: {
    flex: 1,
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  stepTodoText: {
    flex: 1,
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  bottomActions: {
    width: "100%",
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  outlinePill: {
    width: "100%",
    minHeight: 46,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.textLight,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  outlinePillText: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
});
