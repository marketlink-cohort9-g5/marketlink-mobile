import { Image, StyleSheet, Text, View } from "react-native";

import { BackButton } from "@/components/ui/BackButton";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

interface OnboardingHeaderProps {
  showBack?: boolean;
  backLabel?: string;
  onBackPress?: () => void;
  step?: number;
  totalSteps?: number;
  logoHeight?: number;
}

/**
 * Shared MarketLink header matching Figma Logo\header with back navigation, right-aligned logo, and segmented step bar.
 */
export function OnboardingHeader({
  showBack = true,
  backLabel = "Back",
  onBackPress,
  step,
  totalSteps,
  logoHeight = 45,
}: OnboardingHeaderProps) {
  const hasProgress =
    typeof step === "number" && typeof totalSteps === "number" && totalSteps > 0;

  return (
    <View style={styles.wrapper}>
      <View style={styles.topBar}>
        <View style={styles.backSlot}>
          {showBack ? (
            <BackButton label={backLabel} onPress={onBackPress} />
          ) : null}
        </View>

        <Image
          source={require("../../../assets/images/marketlink/logo.png")}
          style={[styles.logo, { height: logoHeight }]}
          resizeMode="contain"
        />
      </View>

      {hasProgress ? (
        <View style={styles.progressSection}>
          <View style={styles.progressSegments}>
            {Array.from({ length: totalSteps }).map((_, index) => {
              const isCompleted = index < step;
              return (
                <View
                  key={index}
                  style={[
                    styles.segmentBar,
                    isCompleted
                      ? styles.segmentActive
                      : styles.segmentInactive,
                  ]}
                />
              );
            })}
          </View>
          <Text style={styles.stepLabel}>
            Step {step} of {totalSteps}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    gap: spacing.lg,
  },
  topBar: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 45,
  },
  backSlot: {
    flexShrink: 1,
  },
  logo: {
    width: 140,
  },
  progressSection: {
    width: "100%",
    gap: spacing.md,
  },
  progressSegments: {
    width: "100%",
    flexDirection: "row",
    gap: spacing.sm,
  },
  segmentBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentInactive: {
    backgroundColor: colors.border,
  },
  stepLabel: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
});
