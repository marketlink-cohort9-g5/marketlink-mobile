import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import { useRetailer } from "@/context/RetailerContext";
import type { RootState } from "@/store";
import { clearCart } from "@/store/slices/cartSlice";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { formatCurrency } from "@/utils/formatCurrency";

/**
 * Retailer Fulfilment & Delivery Step 2 matching Figma fulfilment/delivery frame.
 */
export default function FulfilmentDeliveryScreen() {
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const {
    wholesalers,
    products,
    profile,
    checkoutDraft,
    setCheckoutDraft,
    placeOrder,
  } = useRetailer();

  const activeWholesaler = useMemo(
    () =>
      wholesalers.find((w) => w.id === checkoutDraft.supplierId) ??
      wholesalers.find((w) => w.id === cartItems[0]?.wholesalerId) ??
      wholesalers[0],
    [cartItems, checkoutDraft.supplierId, wholesalers],
  );

  const selectedAddress = useMemo(
    () =>
      profile.addresses.find((a) => a.id === checkoutDraft.selectedAddressId) ??
      profile.addresses.find((a) => a.isDefault) ??
      profile.addresses[0],
    [checkoutDraft.selectedAddressId, profile.addresses],
  );

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      ),
    [cartItems],
  );

  const deliveryFee = checkoutDraft.fulfilment === "delivery" ? 5000 : 0;
  const total = subtotal + deliveryFee;
  const totalCartons = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleConfirmPlaceOrder = () => {
    const orderLines = cartItems.map((item) => {
      const matched = products.find(
        (p) => p.name.toLowerCase() === item.productName.toLowerCase(),
      );
      return {
        id: `ol-${item.id}-${Date.now()}`,
        productId: matched?.id ?? "prod-indomie",
        name: item.productName,
        sku: matched?.sku ?? "SKU-001",
        packLabel: item.packLabel,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      };
    });

    const created = placeOrder({
      wholesalerId: activeWholesaler.id,
      items: orderLines,
      paymentMethod: checkoutDraft.paymentMethod,
      fulfilment: checkoutDraft.fulfilment,
      deliveryFee,
    });

    dispatch(clearCart());
    router.replace({
      pathname: "/(retailer)/order/[id]",
      params: { id: created.id },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <RetailerHeader
        showBack
        title="Fulfilment & Delivery"
        subtitle="STEP 2 OF 2 • Fulfilment"
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Choose how you want to receive stock</Text>

        {/* Self-Pickup Card */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.optionCard,
            checkoutDraft.fulfilment === "pickup" && styles.optionCardSelected,
          ]}
          onPress={() => setCheckoutDraft({ fulfilment: "pickup" })}
        >
          <View style={styles.optionRow}>
            <View style={styles.iconBox}>
              <Ionicons
                name="storefront-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.optionCopy}>
              <View style={styles.titleRow}>
                <Text style={styles.optionTitle}>
                  Self-Pickup at {activeWholesaler.stall}
                </Text>
                <View style={styles.freeBadge}>
                  <Text style={styles.freeBadgeText}>FREE</Text>
                </View>
              </View>
              <Text style={styles.optionSub}>
                Ready in 45 mins • {activeWholesaler.market}
              </Text>
            </View>
            <View
              style={[
                styles.radio,
                checkoutDraft.fulfilment === "pickup" && styles.radioSelected,
              ]}
            >
              {checkoutDraft.fulfilment === "pickup" ? (
                <View style={styles.radioDot} />
              ) : null}
            </View>
          </View>
        </TouchableOpacity>

        {/* Wholesaler Delivery Card */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.optionCard,
            checkoutDraft.fulfilment === "delivery" && styles.optionCardSelected,
          ]}
          onPress={() => setCheckoutDraft({ fulfilment: "delivery" })}
        >
          <View style={styles.optionRow}>
            <View style={styles.iconBox}>
              <Ionicons
                name="car-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.optionCopy}>
              <View style={styles.titleRow}>
                <Text style={styles.optionTitle}>Wholesaler Delivery</Text>
                <Text style={styles.feeTag}>{formatCurrency(5000)}</Text>
              </View>
              <Text style={styles.optionSub}>
                Estimated delivery by 4:00 PM • Same-day dispatch
              </Text>
            </View>
            <View
              style={[
                styles.radio,
                checkoutDraft.fulfilment === "delivery" && styles.radioSelected,
              ]}
            >
              {checkoutDraft.fulfilment === "delivery" ? (
                <View style={styles.radioDot} />
              ) : null}
            </View>
          </View>
        </TouchableOpacity>

        {/* Delivery Address Card */}
        {checkoutDraft.fulfilment === "delivery" && selectedAddress ? (
          <View style={styles.addressCard}>
            <View style={styles.addressHeader}>
              <Text style={styles.addressKicker}>DELIVERY ADDRESS</Text>
              <TouchableOpacity
                onPress={() => router.push("/(retailer)/profile")}
              >
                <Text style={styles.changeLink}>Change</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.addressName}>
              {profile.shopName} — {selectedAddress.label}
            </Text>
            <Text style={styles.addressDetail}>{selectedAddress.address}</Text>
          </View>
        ) : null}

        {/* Order Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>
            Order Summary ({totalCartons} Cartons)
          </Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLbl}>Goods Subtotal</Text>
            <Text style={styles.summaryVal}>{formatCurrency(subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLbl}>Delivery Fee</Text>
            <Text style={styles.summaryVal}>
              {deliveryFee === 0 ? "Free" : formatCurrency(deliveryFee)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLbl}>Total</Text>
            <Text style={styles.totalVal}>{formatCurrency(total)}</Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.confirmBtn}
          onPress={handleConfirmPlaceOrder}
        >
          <Text style={styles.confirmBtnText}>
            Confirm & Place Order ({formatCurrency(total)}) →
          </Text>
        </TouchableOpacity>

        {checkoutDraft.paymentMethod === "bank_transfer" ? (
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.simTimeoutPill}
            onPress={() =>
              router.push({
                pathname: "/(retailer)/transfer-timeout",
                params: { amount: String(total) },
              })
            }
          >
            <Text style={styles.simTimeoutText}>
              Preview Transfer Timeout State
            </Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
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
  heading: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  optionCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md,
  },
  optionCardSelected: {
    borderColor: colors.primary,
    backgroundColor: "#f8fbff",
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  optionCopy: { flex: 1, gap: 3 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" },
  optionTitle: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  freeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "#dcfce7",
  },
  freeBadgeText: { fontSize: 10, fontWeight: typography.fontWeight.bold, color: "#15803d" },
  feeTag: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: colors.primary },
  optionSub: { fontSize: 12, color: colors.textSecondary },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: { borderColor: colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  addressCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 4,
  },
  addressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addressKicker: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
  },
  changeLink: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: colors.primary },
  addressName: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.text },
  addressDetail: { fontSize: 12, color: colors.textSecondary },
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  summaryTitle: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.text },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryLbl: { fontSize: 13, color: colors.textSecondary },
  summaryVal: { fontSize: 13, fontWeight: typography.fontWeight.semiBold, color: colors.text },
  divider: { height: 1, backgroundColor: colors.border },
  totalLbl: { fontSize: 15, fontWeight: typography.fontWeight.bold, color: colors.text },
  totalVal: { fontSize: 18, fontWeight: typography.fontWeight.bold, color: colors.text },
  confirmBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xs,
  },
  confirmBtnText: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  simTimeoutPill: {
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fecaca",
    backgroundColor: colors.warningLight,
  },
  simTimeoutText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.error,
  },
});
