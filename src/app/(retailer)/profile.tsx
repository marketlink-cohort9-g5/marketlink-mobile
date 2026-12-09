import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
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

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import { useAuth } from "@/context/AuthContext";
import { useRetailer } from "@/context/RetailerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";

/**
 * Retailer Edit Profile Information screen matching Figma Edit profile frame.
 */
export default function EditRetailerProfileScreen() {
  const { user, token, setSession } = useAuth();
  const { profile, updateProfile } = useRetailer();
  const defaultAddress =
    profile.addresses.find((a) => a.isDefault) ?? profile.addresses[0];

  const [shopName, setShopName] = useState(profile.shopName);
  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState(profile.email);
  const [businessType, setBusinessType] = useState(profile.businessType);
  const [marketHub, setMarketHub] = useState(profile.marketHub);
  const [addressLine, setAddressLine] = useState(defaultAddress?.address ?? "");
  const [landmark, setLandmark] = useState(defaultAddress?.landmark ?? "");
  const [cacNumber, setCacNumber] = useState(profile.cacNumber);
  const [stateName, setStateName] = useState(profile.stateName);

  const handleSave = async () => {
    if (!shopName.trim() || !ownerName.trim() || !phone.trim()) {
      AppAlert.alert(
        "Required Fields",
        "Please fill in your store name, owner name, and phone number.",
      );
      return;
    }

    const updatedAddresses = profile.addresses.map((addr) =>
      addr.id === defaultAddress?.id
        ? {
            ...addr,
            address: addressLine.trim() || addr.address,
            landmark: landmark.trim(),
          }
        : addr,
    );

    updateProfile({
      shopName: shopName.trim(),
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      businessType: businessType.trim(),
      marketHub: marketHub.trim(),
      cacNumber: cacNumber.trim(),
      stateName: stateName.trim(),
      addresses: updatedAddresses,
    });

    if (user && token) {
      await setSession(token, {
        ...user,
        name: ownerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        shopName: shopName.trim(),
        shopType: businessType.trim(),
        shopAddress: addressLine.trim(),
      });
    }

    AppAlert.alert(
      "Profile Saved",
      "Your retailer store profile has been updated.",
      [{ text: "Done", onPress: () => router.back() }],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <RetailerHeader showBack title="Edit Profile Information" />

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
          <View style={styles.headingRow}>
            <Text style={styles.heading}>Edit Profile Information</Text>
            <Ionicons name="pencil" size={18} color={colors.text} />
          </View>

          <View style={styles.formCard}>
            <View style={styles.field}>
              <Text style={styles.label}>Store / Shop Name</Text>
              <TextInput
                style={styles.input}
                value={shopName}
                onChangeText={setShopName}
                placeholder="Enter shop name"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Owner Full Name</Text>
              <TextInput
                style={styles.input}
                value={ownerName}
                onChangeText={setOwnerName}
                placeholder="Enter owner name"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="Enter phone number"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>E-Mail Address</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="Enter email address"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Business Type</Text>
              <TextInput
                style={styles.input}
                value={businessType}
                onChangeText={setBusinessType}
                placeholder="Provision Store, Supermarket, Kiosk"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Primary Market Hub</Text>
              <TextInput
                style={styles.input}
                value={marketHub}
                onChangeText={setMarketHub}
                placeholder="Jakande Market Hub"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Shop / Delivery Address</Text>
              <TextInput
                style={styles.input}
                value={addressLine}
                onChangeText={setAddressLine}
                placeholder="Enter delivery address"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Nearest Landmark</Text>
              <TextInput
                style={styles.input}
                value={landmark}
                onChangeText={setLandmark}
                placeholder="Enter landmark"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>RC / CAC Number (Optional)</Text>
              <TextInput
                style={styles.input}
                value={cacNumber}
                onChangeText={setCacNumber}
                placeholder="RC-000000"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>State</Text>
              <TextInput
                style={styles.input}
                value={stateName}
                onChangeText={setStateName}
                placeholder="Lagos"
              />
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.saveBtn}
            onPress={() => void handleSave()}
          >
            <Ionicons name="checkmark-circle" size={18} color={colors.white} />
            <Text style={styles.saveBtnText}>Save & Continue</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surfaceMuted },
  flex: { flex: 1 },
  scrollView: { flex: 1 },
  container: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  headingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heading: {
    fontSize: 20,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  formCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  field: { gap: 5 },
  label: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  input: {
    height: 44,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    color: colors.text,
  },
  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
});
