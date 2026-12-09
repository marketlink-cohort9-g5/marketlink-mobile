import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { AppButton } from "@/components/ui/AppButton";
import { FieldError } from "@/components/ui/FieldError";
import { useAuth } from "@/context/AuthContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { resetToRoute } from "@/utils/navigation";

const SHOP_TYPES = ["Provision Store", "Supermarket", "Mini-Mart", "Kiosk"] as const;

interface ShopSetupErrors {
  shopName?: string;
  shopType?: string;
  shopAddress?: string;
}

/**
 * Retailer shop onboarding screen matching Figma Retailer Shop Details frames.
 */
export default function ShopSetupScreen() {
  const { user, token, setSession } = useAuth();
  const [shopName, setShopName] = useState("");
  const [shopType, setShopType] = useState("");
  const [shopAddress, setShopAddress] = useState("");
  const [showShopTypes, setShowShopTypes] = useState(false);
  const [errors, setErrors] = useState<ShopSetupErrors>({});

  const clearFieldError = (field: keyof ShopSetupErrors) => {
    setErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev,
    );
  };

  const handleSave = async () => {
    const nextErrors: ShopSetupErrors = {};

    if (!shopName.trim()) {
      nextErrors.shopName = "Please enter your shop name.";
    }
    if (!shopType) {
      nextErrors.shopType = "Please select your shop type.";
    }
    if (!shopAddress.trim()) {
      nextErrors.shopAddress = "Please enter your shop address.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    if (user && token) {
      await setSession(token, {
        ...user,
        shopName: shopName.trim(),
        shopType,
        shopAddress: shopAddress.trim(),
      });
    }
    resetToRoute("/(auth)/login");
  };

  const handleSkip = () => {
    resetToRoute("/(auth)/login");
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <OnboardingHeader showBack />

          <Text style={styles.title}>Set Up Your Shop</Text>

          <Text style={styles.description}>
            Tell us a little about your shop so wholesalers can serve you better.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Shop Name</Text>
            <TextInput
              style={[styles.input, Boolean(errors.shopName) && styles.inputError]}
              placeholder="Enter your shop name"
              placeholderTextColor={colors.textSecondary}
              value={shopName}
              onChangeText={(value) => {
                setShopName(value);
                clearFieldError("shopName");
              }}
            />
            <FieldError message={errors.shopName} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Shop Type</Text>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.dropdown,
                Boolean(errors.shopType) && styles.inputError,
              ]}
              onPress={() => setShowShopTypes((prev) => !prev)}
            >
              <Text
                style={[
                  styles.dropdownText,
                  !shopType && styles.dropdownPlaceholder,
                ]}
              >
                {shopType || "Select your shop type"}
              </Text>

              <View
                style={[
                  styles.chevron,
                  showShopTypes && styles.chevronOpen,
                ]}
              />
            </TouchableOpacity>

            {showShopTypes && (
              <View style={styles.dropdownOptions}>
                {SHOP_TYPES.map((type, index) => (
                  <TouchableOpacity
                    key={type}
                    activeOpacity={0.75}
                    style={[
                      styles.dropdownOption,
                      index === SHOP_TYPES.length - 1 && styles.dropdownOptionLast,
                    ]}
                    onPress={() => {
                      setShopType(type);
                      setShowShopTypes(false);
                      clearFieldError("shopType");
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownOptionText,
                        shopType === type && styles.dropdownOptionSelected,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <FieldError message={errors.shopType} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Shop Address</Text>
            <TextInput
              style={[
                styles.input,
                Boolean(errors.shopAddress) && styles.inputError,
              ]}
              placeholder="Enter your shop address"
              placeholderTextColor={colors.textLight}
              value={shopAddress}
              onChangeText={(value) => {
                setShopAddress(value);
                clearFieldError("shopAddress");
              }}
            />
            <FieldError message={errors.shopAddress} />
          </View>

          <Text style={styles.note}>
            You can complete this later from your profile.
          </Text>

          <AppButton title="Save & Continue" onPress={handleSave} />

          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.skipButton}
            onPress={handleSkip}
          >
            <Text style={styles.skipButtonText}>Skip for now.</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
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
  title: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  description: {
    fontSize: typography.fontSize.body,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  field: {
    width: "100%",
    gap: spacing.sm,
  },
  label: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  input: {
    width: "100%",
    height: 52,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  dropdown: {
    width: "100%",
    height: 52,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inputError: {
    borderColor: colors.error,
  },
  dropdownText: {
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  dropdownPlaceholder: {
    color: colors.textLight,
  },
  chevron: {
    width: 11,
    height: 11,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.text,
    transform: [{ rotate: "45deg" }, { translateY: -2 }],
    marginRight: spacing.xs,
  },
  chevronOpen: {
    transform: [{ rotate: "-135deg" }, { translateY: -2 }],
  },
  dropdownOptions: {
    width: "100%",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    overflow: "hidden",
  },
  dropdownOption: {
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownOptionLast: {
    borderBottomWidth: 0,
  },
  dropdownOptionText: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  dropdownOptionSelected: {
    color: colors.primary,
  },
  note: {
    fontSize: typography.fontSize.body,
    color: colors.textLight,
  },
  skipButton: {
    paddingVertical: spacing.xs,
  },
  skipButtonText: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
});
