import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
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
import { requestAndOpenPhotoLibrary } from "@/utils/mediaPicker";
import { isValidPhone } from "@/utils/validators";

const MARKET_LOCATIONS = [
  "Jakande Market",
  "Trade Fair Complex",
  "Balogun Market",
  "Oke-Arin Market",
  "Mile 12 Market",
  "Alaba International",
] as const;

const FMCG_CATEGORY_OPTIONS = [
  "Rice & Grains",
  "Noodles & Pasta",
  "Cooking Oil",
  "Beverages",
  "Detergents",
] as const;

interface EditProfileErrors {
  businessName?: string;
  ownerName?: string;
  marketArea?: string;
  stallAddress?: string;
  phone?: string;
}

function stripCountryPrefix(value: string): string {
  return value.replace(/^\+?234\s*/, "").trim();
}

function formatWithPrefix(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return "";
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("0")) return `+234 ${cleaned.slice(1)}`;
  return `+234 ${cleaned}`;
}

/**
 * Wholesaler stall profile editor matching Figma Edit Profile Wholesaler.
 */
export default function EditWholesalerProfileScreen() {
  const { profile, updateProfile } = useWholesaler();

  const [businessName, setBusinessName] = useState(profile.businessName);
  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [marketArea, setMarketArea] = useState(profile.marketArea);
  const [showMarkets, setShowMarkets] = useState(false);
  const [stallAddress, setStallAddress] = useState(profile.stallAddress);
  const [phoneDigits, setPhoneDigits] = useState(() =>
    stripCountryPrefix(profile.phone),
  );
  const [whatsapp, setWhatsapp] = useState(profile.whatsapp || profile.phone);
  const [sameAsPhone, setSameAsPhone] = useState(true);
  const [avatarUri, setAvatarUri] = useState<string | undefined>(
    profile.avatarUri,
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() =>
    profile.categories
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  );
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

  const handleChangePhoto = async () => {
    const outcome = await requestAndOpenPhotoLibrary();
    if (outcome.status === "success") {
      setAvatarUri(outcome.file.uri);
    } else if (outcome.status === "denied" || outcome.status === "error") {
      Alert.alert("Photo Upload", outcome.message);
    }
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category],
    );
  };

  const handleSave = () => {
    const fullPhone = formatWithPrefix(phoneDigits);
    const nextErrors: EditProfileErrors = {};
    if (!businessName.trim()) {
      nextErrors.businessName = "Enter your business or shop name.";
    }
    if (!ownerName.trim()) {
      nextErrors.ownerName = "Enter the owner's full name.";
    }
    if (!marketArea.trim()) {
      nextErrors.marketArea = "Select your market location.";
    }
    if (!stallAddress.trim()) {
      nextErrors.stallAddress = "Enter your line, block, or shop number.";
    }
    if (!isValidPhone(fullPhone)) {
      nextErrors.phone = "Enter a valid Nigerian phone number.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const categoriesString =
      selectedCategories.length > 0
        ? selectedCategories.join(", ")
        : profile.categories;

    updateProfile({
      businessName: businessName.trim(),
      ownerName: ownerName.trim(),
      marketArea: marketArea.trim(),
      stallAddress: stallAddress.trim(),
      phone: fullPhone,
      whatsapp: sameAsPhone ? fullPhone : whatsapp.trim() || fullPhone,
      avatarUri,
      categories: categoriesString,
    });

    if (Platform.OS === "web") {
      router.back();
      return;
    }

    Alert.alert("Profile Updated", "Your shop profile changes have been saved.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  const resolvedWhatsapp = sameAsPhone
    ? formatWithPrefix(phoneDigits)
    : whatsapp;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <BackButton label="Back" />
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
          {/* Centered Avatar Card */}
          <View style={styles.avatarCard}>
            <View style={styles.avatarWrap}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarBox}>
                  <Text style={styles.avatarText}>{initials || "ML"}</Text>
                </View>
              )}
              <View style={styles.avatarVerifyDot}>
                <Ionicons name="checkmark" size={11} color={colors.white} />
              </View>
            </View>

            <Text style={styles.avatarTitle}>
              {businessName || "Your Stall"}
            </Text>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.changePhotoButton}
              onPress={() => void handleChangePhoto()}
            >
              <Ionicons
                name="camera-outline"
                size={15}
                color={colors.primary}
              />
              <Text style={styles.changePhotoText}>Change Photo</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.formCard}>
            <View style={styles.field}>
              <Text style={styles.label}>Business / Shop Name</Text>
              <TextInput
                style={[
                  styles.input,
                  Boolean(errors.businessName) && styles.inputError,
                ]}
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
                style={[
                  styles.input,
                  Boolean(errors.ownerName) && styles.inputError,
                ]}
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
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.selectInput,
                  Boolean(errors.marketArea) && styles.inputError,
                ]}
                onPress={() => setShowMarkets((prev) => !prev)}
              >
                <Text style={styles.selectText}>
                  {marketArea || "Select market location"}
                </Text>
                <Ionicons
                  name={showMarkets ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
              {showMarkets ? (
                <View style={styles.dropdown}>
                  {MARKET_LOCATIONS.map((market) => (
                    <TouchableOpacity
                      key={market}
                      activeOpacity={0.75}
                      style={[
                        styles.dropdownOption,
                        marketArea === market && styles.dropdownOptionActive,
                      ]}
                      onPress={() => {
                        setMarketArea(market);
                        setShowMarkets(false);
                        clearError("marketArea");
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownText,
                          marketArea === market && styles.dropdownTextActive,
                        ]}
                      >
                        {market}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}
              <FieldError message={errors.marketArea} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Line / Block & Shop Number</Text>
              <TextInput
                style={[
                  styles.input,
                  Boolean(errors.stallAddress) && styles.inputError,
                ]}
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
              <View
                style={[
                  styles.phoneRow,
                  Boolean(errors.phone) && styles.inputError,
                ]}
              >
                <View style={styles.phonePrefixBox}>
                  <Text style={styles.phonePrefixText}>+234</Text>
                </View>
                <TextInput
                  style={styles.phoneInput}
                  value={phoneDigits}
                  onChangeText={(value) => {
                    setPhoneDigits(value);
                    clearError("phone");
                  }}
                  keyboardType="phone-pad"
                  placeholder="803 456 7890"
                  placeholderTextColor={colors.textLight}
                />
              </View>
              <FieldError message={errors.phone} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>WhatsApp Number</Text>
              <TextInput
                style={[styles.input, sameAsPhone && styles.inputMuted]}
                editable={!sameAsPhone}
                value={resolvedWhatsapp}
                onChangeText={setWhatsapp}
                keyboardType="phone-pad"
                placeholder="+234 803 456 7890"
                placeholderTextColor={colors.textLight}
              />

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.checkboxRow}
                onPress={() => setSameAsPhone((prev) => !prev)}
              >
                <View
                  style={[
                    styles.checkbox,
                    sameAsPhone && styles.checkboxChecked,
                  ]}
                >
                  {sameAsPhone ? (
                    <Ionicons name="checkmark" size={13} color={colors.white} />
                  ) : null}
                </View>
                <Text style={styles.checkboxLabel}>Same as phone number</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.field}>
              <View style={styles.categoryHeaderRow}>
                <Text style={styles.label}>Primary FMCG Categories</Text>
                <Text style={styles.selectApplyHint}>Select all that apply</Text>
              </View>
              <View style={styles.chipsWrap}>
                {FMCG_CATEGORY_OPTIONS.map((category) => {
                  const selected = selectedCategories.includes(category);
                  return (
                    <TouchableOpacity
                      key={category}
                      activeOpacity={0.8}
                      style={[
                        styles.categoryChip,
                        selected && styles.categoryChipActive,
                      ]}
                      onPress={() => toggleCategory(category)}
                    >
                      <Text
                        style={[
                          styles.categoryChipText,
                          selected && styles.categoryChipTextActive,
                        ]}
                      >
                        {category}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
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
    fontSize: 17,
    fontWeight: typography.fontWeight.bold,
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
    gap: spacing.md,
  },
  avatarCard: {
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
  },
  avatarWrap: {
    position: "relative",
    marginBottom: 4,
  },
  avatarBox: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 12,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  avatarVerifyDot: {
    position: "absolute",
    right: -4,
    bottom: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.accent,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarTitle: {
    fontSize: 15.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  changePhotoButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 4,
  },
  changePhotoText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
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
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    fontSize: 14.5,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  inputMuted: {
    backgroundColor: colors.primaryLight,
    color: colors.textSecondary,
  },
  inputError: {
    borderColor: colors.error,
  },
  selectInput: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectText: {
    fontSize: 14.5,
    color: colors.text,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.white,
    overflow: "hidden",
  },
  dropdownOption: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  dropdownOptionActive: {
    backgroundColor: colors.primaryLight,
  },
  dropdownText: {
    fontSize: 13.5,
    color: colors.text,
  },
  dropdownTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeight.semiBold,
  },
  phoneRow: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  phonePrefixBox: {
    height: "100%",
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  phonePrefixText: {
    fontSize: 13.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14.5,
    color: colors.text,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: 2,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxLabel: {
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  categoryHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectApplyHint: {
    fontSize: 11,
    color: colors.warning,
    fontWeight: typography.fontWeight.medium,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    fontSize: 12.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  categoryChipTextActive: {
    color: colors.white,
  },
  actions: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  cancelButton: {
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontSize: 14.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
});
