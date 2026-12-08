import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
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

import { AppButton } from "@/components/ui/AppButton";
import { BackButton } from "@/components/ui/BackButton";
import { FieldError } from "@/components/ui/FieldError";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { isValidPhone } from "@/utils/validators";

interface EditProfileErrors {
  businessName?: string;
  ownerName?: string;
  marketArea?: string;
  stallAddress?: string;
  phone?: string;
}

/**
 * Wholesaler stall profile editor matching Figma Edit Profile Wholesaler.
 */
export default function EditWholesalerProfileScreen() {
  const { profile, updateProfile } = useWholesaler();

  const [businessName, setBusinessName] = useState(profile.businessName);
  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [marketArea, setMarketArea] = useState(profile.marketArea);
  const [stallAddress, setStallAddress] = useState(profile.stallAddress);
  const [phone, setPhone] = useState(profile.phone);
  const [categories, setCategories] = useState(profile.categories);
  const [errors, setErrors] = useState<EditProfileErrors>({});

  const initials = businessName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");

  const clearError = (field: keyof EditProfileErrors) => {
    setErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev,
    );
  };

  const handleSave = () => {
    const nextErrors: EditProfileErrors = {};
    if (!businessName.trim()) {
      nextErrors.businessName = "Enter your business or shop name.";
    }
    if (!ownerName.trim()) {
      nextErrors.ownerName = "Enter the owner's full name.";
    }
    if (!marketArea.trim()) {
      nextErrors.marketArea = "Enter your market location.";
    }
    if (!stallAddress.trim()) {
      nextErrors.stallAddress = "Enter your line, block, or shop number.";
    }
    if (!isValidPhone(phone)) {
      nextErrors.phone = "Enter a valid Nigerian phone number.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    updateProfile({
      businessName: businessName.trim(),
      ownerName: ownerName.trim(),
      marketArea: marketArea.trim(),
      stallAddress: stallAddress.trim(),
      phone: phone.trim(),
      categories: categories.trim() || profile.categories,
    });

    if (Platform.OS === "web") {
      router.back();
      return;
    }

    Alert.alert("Profile Updated", "Your shop profile changes have been saved.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <BackButton label="Cancel" />
        <Text style={styles.topBarTitle}>Edit Shop Profile</Text>
        <View style={styles.topBarSpacer} />
      </View>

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
          {/* Stall Avatar / Initials Card */}
          <View style={styles.avatarCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>{initials || "ML"}</Text>
            </View>
            <View style={styles.avatarInfo}>
              <Text style={styles.avatarTitle}>{businessName || "Your Stall"}</Text>
              <Text style={styles.avatarSubtitle}>
                ID: {profile.wholesalerId} • {marketArea || "Market"}
              </Text>
            </View>
          </View>

          <View style={styles.formCard}>
            <View style={styles.field}>
              <Text style={styles.label}>Business / Shop Name</Text>
              <TextInput
                style={[styles.input, Boolean(errors.businessName) && styles.inputError]}
                value={businessName}
                onChangeText={(value) => {
                  setBusinessName(value);
                  clearError("businessName");
                }}
                placeholder="Ade Provision Stores"
                placeholderTextColor={colors.textLight}
              />
              <FieldError message={errors.businessName} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Owner Full Name</Text>
              <TextInput
                style={[styles.input, Boolean(errors.ownerName) && styles.inputError]}
                value={ownerName}
                onChangeText={(value) => {
                  setOwnerName(value);
                  clearError("ownerName");
                }}
                placeholder="Adebayo Ogunlesi"
                placeholderTextColor={colors.textLight}
              />
              <FieldError message={errors.ownerName} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Market Location</Text>
              <TextInput
                style={[styles.input, Boolean(errors.marketArea) && styles.inputError]}
                value={marketArea}
                onChangeText={(value) => {
                  setMarketArea(value);
                  clearError("marketArea");
                }}
                placeholder="Jakande Market"
                placeholderTextColor={colors.textLight}
              />
              <FieldError message={errors.marketArea} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Line / Block & Shop Number</Text>
              <TextInput
                style={[styles.input, Boolean(errors.stallAddress) && styles.inputError]}
                value={stallAddress}
                onChangeText={(value) => {
                  setStallAddress(value);
                  clearError("stallAddress");
                }}
                placeholder="Line C, Shop 14"
                placeholderTextColor={colors.textLight}
              />
              <FieldError message={errors.stallAddress} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                style={[styles.input, Boolean(errors.phone) && styles.inputError]}
                value={phone}
                onChangeText={(value) => {
                  setPhone(value);
                  clearError("phone");
                }}
                keyboardType="phone-pad"
                placeholder="+234 803 456 7890"
                placeholderTextColor={colors.textLight}
              />
              <FieldError message={errors.phone} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Primary Categories</Text>
              <TextInput
                style={styles.input}
                value={categories}
                onChangeText={setCategories}
                placeholder="Rice & Grains, Noodles & Pasta"
                placeholderTextColor={colors.textLight}
              />
            </View>
          </View>

          <View style={styles.actions}>
            <AppButton
              title="Save Changes"
              variant="accent"
              onPress={handleSave}
            />
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.cancelButton}
              onPress={() => router.back()}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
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
  avatarCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  avatarInfo: {
    flex: 1,
    gap: 4,
  },
  avatarTitle: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  avatarSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  formCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    fontSize: typography.fontSize.body,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  inputError: {
    borderColor: colors.error,
  },
  actions: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  cancelButton: {
    height: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
});
