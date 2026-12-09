import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import { useRetailer } from "@/context/RetailerContext";
import type { RootState } from "@/store";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { formatCurrency } from "@/utils/formatCurrency";

/**
 * Retailer Checkout & Payment Step 1 matching Figma Checkout & payment screen.
 */
export default function CheckoutPaymentScreen() {
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const { wholesalers, checkoutDraft, setCheckoutDraft } = useRetailer();

  const activeWholesaler = useMemo(
    () =>
      wholesalers.find((w) => w.id === checkoutDraft.supplierId) ??
      wholesalers.find((w) => w.id === cartItems[0]?.wholesalerId) ??
      wholesalers[0],
    [cartItems, checkoutDraft.supplierId, wholesalers],
  );

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      ),
    [cartItems],
  );

  const totalCartons = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <RetailerHeader
        showBack
        title="Checkout & Payment"
        rightBadgeText="Same-Day Dispatch"
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.stepRow}>
          <Text style={styles.stepLabel}>STEP 1 OF 2 • Cart Checkout</Text>
          <Text style={styles.stepHint}>Review items & pick payment</Text>
        </View>

        {/* Supplier & Items Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.kicker}>SUPPLIER</Text>
              <Text style={styles.supplierName}>{activeWholesaler.name}</Text>
            </View>
            <View style={styles.cartonsPill}>
              <Text style={styles.cartonsText}>{totalCartons} Cartons</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {cartItems.map((item) => (
            <View key={item.id} style={styles.lineRow}>
              <Text style={styles.lineName} numberOfLines={1}>
                {item.quantity} × {item.productName}
              </Text>
              <Text style={styles.linePrice}>
                {formatCurrency(item.unitPrice * item.quantity)}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.lineRow}>
            <Text style={styles.mutedText}>Subtotal ({totalCartons} cartons)</Text>
            <Text style={styles.summaryVal}>{formatCurrency(subtotal)}</Text>
          </View>
          <View style={styles.lineRow}>
            <Text style={styles.mutedText}>Market / Admin Loading Fee</Text>
            <Text style={styles.freeText}>Free</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Payable</Text>
            <Text style={styles.totalValue}>{formatCurrency(subtotal)}</Text>
          </View>
        </View>

        {/* Payment Method Selection */}
        <Text style={styles.sectionTitle}>Select Payment Method</Text>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.radioCard,
            checkoutDraft.paymentMethod === "bank_transfer" &&
              styles.radioCardSelected,
          ]}
          onPress={() => setCheckoutDraft({ paymentMethod: "bank_transfer" })}
        >
          <View style={styles.radioRow}>
            <View style={styles.radioIconBox}>
              <Ionicons
                name="card-outline"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={styles.radioCopy}>
              <View style={styles.radioTitleRow}>
                <Text style={styles.radioTitle}>Bank Transfer</Text>
                <View style={styles.recPill}>
                  <Text style={styles.recPillText}>Recommended</Text>
                </View>
              </View>
              <Text style={styles.radioSub}>
                Instant virtual account • Protected escrow settlement
              </Text>
            </View>
            <View
              style={[
                styles.radioCircle,
                checkoutDraft.paymentMethod === "bank_transfer" &&
                  styles.radioCircleSelected,
              ]}
            >
              {checkoutDraft.paymentMethod === "bank_transfer" ? (
                <View style={styles.radioDot} />
              ) : null}
            </View>
          </View>

          {checkoutDraft.paymentMethod === "bank_transfer" ? (
            <View style={styles.bankBox}>
              <Text style={styles.bankLabel}>
                Bank: MarketLink Escrow Bank Plc
              </Text>
              <Text style={styles.bankLabel}>Account Number: 0091827364</Text>
              <Text style={styles.bankLabel}>
                Account Name: {activeWholesaler.name} / Escrow
              </Text>
            </View>
          ) : null}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.radioCard,
            checkoutDraft.paymentMethod === "pay_at_stall" &&
              styles.radioCardSelected,
          ]}
          onPress={() => setCheckoutDraft({ paymentMethod: "pay_at_stall" })}
        >
          <View style={styles.radioRow}>
            <View style={styles.radioIconBox}>
              <Ionicons
                name="cash-outline"
                size={20}
                color={colors.textSecondary}
              />
            </View>
            <View style={styles.radioCopy}>
              <Text style={styles.radioTitle}>Pay at Stall</Text>
              <Text style={styles.radioSub}>
                Settle cash or transfer directly at {activeWholesaler.stall}
              </Text>
            </View>
            <View
              style={[
                styles.radioCircle,
                checkoutDraft.paymentMethod === "pay_at_stall" &&
                  styles.radioCircleSelected,
              ]}
            >
              {checkoutDraft.paymentMethod === "pay_at_stall" ? (
                <View style={styles.radioDot} />
              ) : null}
            </View>
          </View>
        </TouchableOpacity>

        {/* Delivery Note */}
        <View style={styles.noteBlock}>
          <Text style={styles.sectionTitle}>Delivery / Pickup Note</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="Optional instructions for packing or dispatch..."
            placeholderTextColor={colors.textLight}
            value={checkoutDraft.deliveryNote}
            onChangeText={(text) => setCheckoutDraft({ deliveryNote: text })}
            multiline
          />
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.primaryCta}
          onPress={() => router.push("/(retailer)/fulfilment")}
        >
          <Text style={styles.primaryCtaText}>Continue to Fulfilment →</Text>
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
  stepRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    letterSpacing: 0.4,
  },
  stepHint: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  kicker: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
  },
  supplierName: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  cartonsPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
  },
  cartonsText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  lineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  lineName: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
  },
  linePrice: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  mutedText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  summaryVal: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  freeText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.bold,
    color: "#15803d",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  sectionTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  radioCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  radioCardSelected: {
    borderColor: colors.primary,
    backgroundColor: "#f8fbff",
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  radioIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  radioCopy: {
    flex: 1,
    gap: 2,
  },
  radioTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  radioTitle: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  recPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: "#dcfce7",
  },
  recPillText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: "#15803d",
  },
  radioSub: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleSelected: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  bankBox: {
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
    padding: spacing.sm,
    gap: 3,
  },
  bankLabel: {
    fontSize: 12,
    color: colors.primaryDark,
    fontWeight: typography.fontWeight.medium,
  },
  noteBlock: {
    gap: spacing.xs,
  },
  noteInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    minHeight: 74,
    fontSize: 13,
    color: colors.text,
    textAlignVertical: "top",
  },
  primaryCta: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xs,
  },
  primaryCtaText: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
});
