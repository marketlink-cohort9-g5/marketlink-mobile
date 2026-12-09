import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import { useRetailer } from "@/context/RetailerContext";
import type { RootState } from "@/store";
import { clearCart } from "@/store/slices/cartSlice";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/formatCurrency";

/**
 * Bank Transfer Timed Out exception screen matching Figma Transfeer time out frame.
 */
export default function TransferTimeoutScreen() {
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const { amount } = useLocalSearchParams<{ amount?: string }>();
  const { wholesalers, products, checkoutDraft, placeOrder } = useRetailer();

  const numericAmount = Number(amount || 221000);
  const activeWholesaler =
    wholesalers.find((w) => w.id === checkoutDraft.supplierId) ?? wholesalers[0];

  const completeWithMethod = (method: "bank_transfer" | "pay_at_stall") => {
    const items =
      cartItems.length > 0
        ? cartItems.map((item) => {
            const matched = products.find(
              (p) => p.name.toLowerCase() === item.productName.toLowerCase(),
            );
            return {
              id: `ol-${item.id}`,
              productId: matched?.id ?? "prod-indomie",
              name: item.productName,
              sku: matched?.sku ?? "SKU-001",
              packLabel: item.packLabel,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
            };
          })
        : [
            {
              id: "ol-retry-1",
              productId: "prod-semovita",
              name: "Golden Penny Semovita (10kg)",
              sku: "GPS-10KG",
              packLabel: "10kg Bag",
              quantity: 6,
              unitPrice: 18500,
            },
          ];

    const created = placeOrder({
      wholesalerId: activeWholesaler.id,
      items,
      paymentMethod: method,
      fulfilment: checkoutDraft.fulfilment,
      deliveryFee: checkoutDraft.fulfilment === "delivery" ? 5000 : 0,
    });

    dispatch(clearCart());
    router.replace({
      pathname: "/(retailer)/order/[id]",
      params: { id: created.id },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <RetailerHeader showBack title="Payment Status" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.errorBanner}>
          <View style={styles.errorIcon}>
            <Ionicons name="time-outline" size={28} color={colors.white} />
          </View>
          <Text style={styles.errorTitle}>Bank Transfer Timed Out</Text>
          <Text style={styles.errorSub}>
            We couldn&apos;t confirm your {formatCurrency(numericAmount)}{" "}
            transfer within the 15-minute window.
          </Text>
        </View>

        <View style={styles.refCard}>
          <View>
            <Text style={styles.refKicker}>ORDER REFERENCE</Text>
            <Text style={styles.refId}>#ML-NG-88392</Text>
          </View>
          <View style={styles.expiredPill}>
            <Text style={styles.expiredText}>Expired</Text>
          </View>
        </View>

        <View style={styles.stepsCard}>
          <Text style={styles.stepsHeading}>What to do next</Text>
          <View style={styles.stepItem}>
            <View style={styles.stepNum}>
              <Text style={styles.stepNumText}>1</Text>
            </View>
            <Text style={styles.stepText}>
              Check your bank debit alert or transaction receipt before retrying.
            </Text>
          </View>
          <View style={styles.stepItem}>
            <View style={styles.stepNum}>
              <Text style={styles.stepNumText}>2</Text>
            </View>
            <Text style={styles.stepText}>
              Wait 2–3 minutes or retry bank transfer / switch to Pay at Stall.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.retryBtn}
          onPress={() => completeWithMethod("bank_transfer")}
        >
          <Text style={styles.retryBtnText}>Retry Bank Transfer</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.stallBtn}
          onPress={() => completeWithMethod("pay_at_stall")}
        >
          <Text style={styles.stallBtnText}>Switch to Pay at Stall / Cash</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.75}
          style={styles.supportLink}
          onPress={() =>
            AppAlert.alert(
              "MarketLink Support",
              "Reach our Payment Reconciliation desk at support@marketlink.ng or WhatsApp +234 800 555 0100.",
            )
          }
        >
          <Text style={styles.supportLinkText}>Contact Support / WhatsApp</Text>
        </TouchableOpacity>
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
  errorBanner: {
    backgroundColor: colors.warningLight,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#fecaca",
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.sm,
  },
  errorIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.error,
    alignItems: "center",
    justifyContent: "center",
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: typography.fontWeight.bold,
    color: colors.error,
    textAlign: "center",
  },
  errorSub: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 19,
  },
  refCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  refKicker: { fontSize: 10, fontWeight: typography.fontWeight.bold, color: colors.textSecondary },
  refId: { fontSize: 15, fontWeight: typography.fontWeight.bold, color: colors.text },
  expiredPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: colors.warningLight,
  },
  expiredText: { fontSize: 11, fontWeight: typography.fontWeight.bold, color: colors.error },
  stepsCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  stepsHeading: { fontSize: 15, fontWeight: typography.fontWeight.bold, color: colors.text },
  stepItem: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumText: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: colors.primary },
  stepText: { flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
  retryBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  retryBtnText: { fontSize: 15, fontWeight: typography.fontWeight.bold, color: colors.white },
  stallBtn: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 12,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  stallBtnText: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.primary },
  supportLink: { alignSelf: "center", paddingVertical: spacing.xs },
  supportLinkText: { fontSize: 13, fontWeight: typography.fontWeight.bold, color: colors.primary },
});
