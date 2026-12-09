import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { AppButton } from "@/components/ui/AppButton";
import { CheckboxRow } from "@/components/ui/CheckboxRow";
import { FieldError } from "@/components/ui/FieldError";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { resetToRoute } from "@/utils/navigation";

const DELIVERY_AREAS = [
  "Lagos Island",
  "Yaba",
  "Oshodi",
  "Surulere",
  "Ikorodu",
  "Abule-Egba",
] as const;

interface DeliveryErrors {
  fulfillment?: string;
  areas?: string;
  fee?: string;
}

/**
 * Wholesaler registration Step 4 screen for pickup, delivery areas, and fee rules.
 */
export default function WholesalerDeliveryScreen() {
  const { businessName, marketArea } = useLocalSearchParams<{
    businessName?: string;
    marketArea?: string;
  }>();

  const [pickupEnabled, setPickupEnabled] = useState(true);
  const [deliveryEnabled, setDeliveryEnabled] = useState(true);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([
    "Lagos Island",
    "Yaba",
  ]);
  const [feePerOrder, setFeePerOrder] = useState(true);
  const [freeAboveThreshold, setFreeAboveThreshold] = useState(false);
  const [errors, setErrors] = useState<DeliveryErrors>({});

  const clearFieldError = (field: keyof DeliveryErrors) => {
    setErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev,
    );
  };

  const toggleArea = (area: string) => {
    setSelectedAreas((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area],
    );
    clearFieldError("areas");
  };

  const handleContinue = () => {
    const nextErrors: DeliveryErrors = {};

    if (!pickupEnabled && !deliveryEnabled) {
      nextErrors.fulfillment =
        "Choose at least one way retailers can receive their orders.";
    }

    if (deliveryEnabled && selectedAreas.length === 0) {
      nextErrors.areas =
        "Choose at least one area you deliver to, or uncheck delivery.";
    }

    if (deliveryEnabled && !feePerOrder && !freeAboveThreshold) {
      nextErrors.fee = "Choose how delivery fees apply for your orders.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    resetToRoute({
      pathname: "/(wholesaler)/pending-verification",
      params: {
        businessName: businessName || "Ade Provision Store",
        marketArea: marketArea || "Jakande Market",
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <OnboardingHeader showBack step={4} totalSteps={4} />

        <Text style={styles.heading}>Pickup &amp; Delivery</Text>

        <Text style={styles.subtitle}>
          Tell us how retailers can receive their orders from your business.
        </Text>

        <Text style={styles.sectionTitle}>How can retailers get orders?</Text>
        <View
          style={[
            styles.card,
            Boolean(errors.fulfillment) && styles.cardError,
          ]}
        >
          <CheckboxRow
            label="Pickup at my shop"
            checked={pickupEnabled}
            onToggle={() => {
              setPickupEnabled((prev) => !prev);
              clearFieldError("fulfillment");
            }}
          />
          <CheckboxRow
            label="I deliver to retailers"
            checked={deliveryEnabled}
            onToggle={() => {
              setDeliveryEnabled((prev) => {
                const next = !prev;
                if (!next) {
                  clearFieldError("areas");
                  clearFieldError("fee");
                }
                return next;
              });
              clearFieldError("fulfillment");
            }}
          />
        </View>
        <FieldError message={errors.fulfillment} />

        <Text style={styles.sectionTitle}>Areas you deliver to</Text>
        <View
          style={[
            styles.card,
            styles.areasCard,
            Boolean(errors.areas) && styles.cardError,
          ]}
        >
          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator
            contentContainerStyle={styles.areasList}
          >
            {DELIVERY_AREAS.map((area) => (
              <CheckboxRow
                key={area}
                label={area}
                checked={selectedAreas.includes(area)}
                onToggle={() => toggleArea(area)}
              />
            ))}
          </ScrollView>
        </View>
        <FieldError message={errors.areas} />

        <Text style={styles.sectionTitle}>Delivery Fee</Text>
        <View style={[styles.card, Boolean(errors.fee) && styles.cardError]}>
          <CheckboxRow
            label="I set the fee for each order"
            checked={feePerOrder}
            onToggle={() => {
              setFeePerOrder((prev) => !prev);
              clearFieldError("fee");
            }}
            compactText
          />
          <CheckboxRow
            label="Free above a set order value"
            checked={freeAboveThreshold}
            onToggle={() => {
              setFreeAboveThreshold((prev) => !prev);
              clearFieldError("fee");
            }}
            compactText
          />
        </View>
        <FieldError message={errors.fee} />

        <AppButton
          title="Continue"
          variant="accent"
          style={styles.continueSpacing}
          onPress={handleContinue}
        />

        <Text style={styles.footerHint}>
          Next: add your first products. You can change this later.
        </Text>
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
    alignItems: "flex-start",
  },
  heading: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  card: {
    width: "100%",
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    gap: 22,
  },
  cardError: {
    borderColor: colors.error,
  },
  areasCard: {
    maxHeight: 215,
    paddingVertical: spacing.lg,
  },
  areasList: {
    gap: 22,
  },
  continueSpacing: {
    marginTop: spacing.xs,
  },
  footerHint: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});
