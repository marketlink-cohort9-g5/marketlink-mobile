import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { AppButton } from "@/components/ui/AppButton";
import { useAuth } from "@/context/AuthContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

/**
 * OTP verification confirmation screen matching Figma OTP Successful frames.
 */
export default function VerifySuccessScreen() {
  const { setSession } = useAuth();
  const { accountType, fullName, email, phone } = useLocalSearchParams<{
    accountType?: string;
    fullName?: string;
    email?: string;
    phone?: string;
  }>();
  const role = accountType === "wholesaler" ? "wholesaler" : "retailer";
  const isWholesaler = role === "wholesaler";

  const description = isWholesaler
    ? "Your phone number has been successfully verified. Let's continue setting up your wholesale business."
    : "Your phone number has been successfully verified. Let's continue setting up your shop.";

  const buttonTitle = isWholesaler
    ? "Continue to Business Details"
    : "Continue to Shop";

  const handleContinue = async () => {
    await setSession("demo_token", {
      id: `user_${Date.now()}`,
      name: fullName?.trim() || "MarketLink User",
      phone: phone?.trim() || "08000000000",
      email: email?.trim() || undefined,
      role,
      isVerified: true,
    });

    if (isWholesaler) {
      router.replace("/(auth)/wholesaler-business");
      return;
    }
    router.replace("/(auth)/shop-setup");
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <OnboardingHeader showBack />

        <View style={styles.body}>
          <View style={styles.badgeCircle}>
            <Ionicons name="checkmark" size={56} color={colors.white} />
          </View>

          <Text style={styles.title}>{"Phone Number\nVerified!"}</Text>

          <Text style={styles.description}>{description}</Text>

          <AppButton
            title={buttonTitle}
            variant="accent"
            style={styles.ctaSpacing}
            onPress={handleContinue}
          />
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
  },
  body: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  badgeCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: typography.fontSize.heading,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    letterSpacing: 1.6,
    textAlign: "center",
  },
  description: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 26,
  },
  ctaSpacing: {
    marginTop: spacing.lg,
  },
});
