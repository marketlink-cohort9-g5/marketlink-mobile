import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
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
import { resetToRoute } from "@/utils/navigation";

const MARKET_HUBS = [
  {
    name: "Jakande Market Hub",
    subtitle: "Lagos Mainland • FMCG & Bulk Provisions • Same-day dispatch available",
  },
  {
    name: "Trade Fair Complex Hub",
    subtitle: "Badagry Expressway • General Wholesale • Bulk carton pricing",
  },
  {
    name: "Oke-Arin Market Hub",
    subtitle: "Lagos Island • Packaged Foods, Oils & Grains",
  },
] as const;

/**
 * Retailer Store Settings & Profile tab matching Figma Retailer's Profile page.
 */
export default function RetailerProfileTabScreen() {
  const { signOut } = useAuth();
  const { profile, updateProfile, addDeliveryAddress, setDefaultAddress } =
    useRetailer();

  const [showHubModal, setShowHubModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrLine, setAddrLine] = useState("");
  const [addrLandmark, setAddrLandmark] = useState("");

  const initials = profile.shopName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() || "")
    .join("");

  const handleLogout = () => {
    AppAlert.alert("Log Out", "Are you sure you want to log out of MarketLink?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: () => {
          void signOut().then(() => resetToRoute("/(auth)/login"));
        },
      },
    ]);
  };

  const handleSaveAddress = () => {
    if (!addrLabel.trim() || !addrLine.trim()) {
      AppAlert.alert(
        "Missing Address",
        "Please enter both an address label and street address.",
      );
      return;
    }
    addDeliveryAddress(addrLabel, addrLine, addrLandmark);
    setAddrLabel("");
    setAddrLine("");
    setAddrLandmark("");
    setShowAddressModal(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <RetailerHeader />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleBlock}>
          <Text style={styles.heading}>Store Settings</Text>
          <Text style={styles.subheading}>
            Manage your market hub, delivery details & alerts.
          </Text>
        </View>

        {/* Store Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarBox}>
            <Text style={styles.avatarText}>{initials || "CM"}</Text>
          </View>

          <View style={styles.profileCopy}>
            <Text style={styles.shopName}>{profile.shopName}</Text>
            <Text style={styles.ownerMeta}>
              {profile.ownerName} • {profile.phone}
            </Text>
            <View style={styles.badgeRow}>
              <View style={styles.verifiedPill}>
                <Text style={styles.verifiedText}>VERIFIED RETAILER</Text>
              </View>
              <Text style={styles.idText}>ID: ML-8841</Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.editIconBtn}
            onPress={() => router.push("/(retailer)/profile")}
            accessibilityLabel="Edit Profile Information"
          >
            <Ionicons name="create-outline" size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Preferred Sourcing Hub */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionKicker}>PREFERRED SOURCING HUB</Text>
          <TouchableOpacity onPress={() => setShowHubModal(true)}>
            <Text style={styles.sectionLink}>Change</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.hubCard}
          onPress={() => setShowHubModal(true)}
        >
          <View style={styles.hubIcon}>
            <Ionicons name="storefront" size={20} color={colors.white} />
          </View>
          <View style={styles.hubCopy}>
            <Text style={styles.hubTitle}>{profile.marketHub}</Text>
            <Text style={styles.hubSub}>{profile.marketHubSubtitle}</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        {/* Saved Delivery Addresses */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionKicker}>SAVED DELIVERY ADDRESSES</Text>
          <TouchableOpacity onPress={() => setShowAddressModal(true)}>
            <Text style={styles.sectionLink}>+ Add New</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.addressList}>
          {profile.addresses.map((addr) => (
            <TouchableOpacity
              key={addr.id}
              activeOpacity={0.85}
              style={styles.addressCard}
              onPress={() => setDefaultAddress(addr.id)}
            >
              <View style={styles.addressTop}>
                <View style={styles.addressTitleWrap}>
                  <Ionicons
                    name="location-outline"
                    size={16}
                    color={colors.primary}
                  />
                  <Text style={styles.addressLabel}>{addr.label}</Text>
                  {addr.isDefault ? (
                    <View style={styles.defaultPill}>
                      <Text style={styles.defaultPillText}>DEFAULT</Text>
                    </View>
                  ) : null}
                </View>
                <Ionicons
                  name={addr.isDefault ? "radio-button-on" : "radio-button-off"}
                  size={18}
                  color={addr.isDefault ? colors.primary : colors.textLight}
                />
              </View>
              <Text style={styles.addressText}>{addr.address}</Text>
              {addr.landmark ? (
                <Text style={styles.addressLandmark}>{addr.landmark}</Text>
              ) : null}
            </TouchableOpacity>
          ))}
        </View>

        {/* Notification Preferences */}
        <Text style={styles.sectionKicker}>NOTIFICATION PREFERENCES</Text>
        <View style={styles.prefsCard}>
          <View style={[styles.prefRow, styles.prefRowBorder]}>
            <View style={styles.prefCopy}>
              <Text style={styles.prefTitle}>Order & Dispatch Alerts</Text>
              <Text style={styles.prefSub}>
                SMS & push alerts for order updates
              </Text>
            </View>
            <Switch
              value={profile.orderAlerts}
              onValueChange={(value) => updateProfile({ orderAlerts: value })}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>

          <View style={styles.prefRow}>
            <View style={styles.prefCopy}>
              <Text style={styles.prefTitle}>Wholesale Price Drops</Text>
              <Text style={styles.prefSub}>
                Weekly carton price summaries at {profile.marketHub}
              </Text>
            </View>
            <Switch
              value={profile.priceDropAlerts}
              onValueChange={(value) =>
                updateProfile({ priceDropAlerts: value })
              }
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.logoutBtn}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Change Hub Modal */}
      <Modal
        visible={showHubModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowHubModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Select Sourcing Hub</Text>
            {MARKET_HUBS.map((hub) => {
              const selected = profile.marketHub === hub.name;
              return (
                <TouchableOpacity
                  key={hub.name}
                  style={[styles.hubOption, selected && styles.hubOptionActive]}
                  onPress={() => {
                    updateProfile({
                      marketHub: hub.name,
                      marketHubSubtitle: hub.subtitle,
                    });
                    setShowHubModal(false);
                  }}
                >
                  <Text style={styles.hubOptionTitle}>{hub.name}</Text>
                  <Text style={styles.hubOptionSub}>{hub.subtitle}</Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setShowHubModal(false)}
            >
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Add Address Modal */}
      <Modal
        visible={showAddressModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddressModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Delivery Address</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Label (e.g. Branch Store)"
              value={addrLabel}
              onChangeText={setAddrLabel}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Full Street / Complex Address"
              value={addrLine}
              onChangeText={setAddrLine}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Nearest Landmark (Optional)"
              value={addrLandmark}
              onChangeText={setAddrLandmark}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowAddressModal(false)}
              >
                <Text style={styles.modalCloseText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveAddress}
              >
                <Text style={styles.modalSaveText}>Save Address</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surfaceMuted },
  scrollView: { flex: 1 },
  container: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  titleBlock: { gap: 2 },
  heading: {
    fontSize: 22,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subheading: { fontSize: 13, color: colors.textSecondary },
  profileCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatarBox: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  profileCopy: { flex: 1, gap: 3 },
  shopName: { fontSize: 16, fontWeight: typography.fontWeight.bold, color: colors.text },
  ownerMeta: { fontSize: 12, color: colors.textSecondary },
  badgeRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  verifiedPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: colors.primaryLight,
  },
  verifiedText: { fontSize: 10, fontWeight: typography.fontWeight.bold, color: colors.primary },
  idText: { fontSize: 11, color: colors.textSecondary, fontWeight: typography.fontWeight.medium },
  editIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  sectionKicker: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
    letterSpacing: 0.5,
  },
  sectionLink: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  hubCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  hubIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  hubCopy: { flex: 1, gap: 2 },
  hubTitle: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.text },
  hubSub: { fontSize: 12, color: colors.textSecondary, lineHeight: 17 },
  addressList: { gap: spacing.sm },
  addressCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 4,
  },
  addressTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addressTitleWrap: { flexDirection: "row", alignItems: "center", gap: 6 },
  addressLabel: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.text },
  defaultPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    backgroundColor: colors.primaryLight,
  },
  defaultPillText: { fontSize: 9, fontWeight: typography.fontWeight.bold, color: colors.primary },
  addressText: { fontSize: 12, color: colors.textSecondary },
  addressLandmark: { fontSize: 11, color: colors.textLight },
  prefsCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  prefRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.md,
    gap: spacing.md,
  },
  prefRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  prefCopy: { flex: 1, gap: 2 },
  prefTitle: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.text },
  prefSub: { fontSize: 12, color: colors.textSecondary },
  logoutBtn: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 12,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: spacing.xs,
  },
  logoutText: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.error },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  modalTitle: { fontSize: 17, fontWeight: typography.fontWeight.bold, color: colors.text, marginBottom: 4 },
  hubOption: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 3,
  },
  hubOptionActive: { borderColor: colors.primary, backgroundColor: colors.primaryLight },
  hubOptionTitle: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.text },
  hubOptionSub: { fontSize: 12, color: colors.textSecondary },
  modalCloseBtn: { alignSelf: "center", paddingVertical: 8, marginTop: 4 },
  modalCloseText: { fontSize: 13, fontWeight: typography.fontWeight.bold, color: colors.textSecondary },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    height: 44,
    fontSize: 13,
    color: colors.text,
  },
  modalActions: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.xs },
  modalCancelBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSaveBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  modalSaveText: { fontSize: 13, fontWeight: typography.fontWeight.bold, color: colors.white },
});
