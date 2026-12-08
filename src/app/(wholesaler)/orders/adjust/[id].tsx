import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { BackButton } from "@/components/ui/BackButton";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { formatCurrency } from "@/utils/format";

const ADJUSTMENT_REASONS = [
  "Low stock available",
  "Partial pack remaining",
  "Batch allocation limit",
] as const;

/**
 * Wholesaler order quantity adjustment screen matching Figma Adjust Quantities.
 */
export default function AdjustOrderQuantitiesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, adjustOrderQuantities } = useWholesaler();
  const order = orders.find((item) => item.id === id) ?? orders[0];

  const [items, setItems] = useState(() =>
    order ? order.items.map((item) => ({ ...item })) : [],
  );
  const [selectedReason, setSelectedReason] = useState<string>(
    ADJUSTMENT_REASONS[0],
  );

  if (!order) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.emptyWrap}>
          <BackButton />
          <Text style={styles.emptyText}>Order not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const originalTotal = order.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
  const adjustedTotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  const changeQty = (itemId: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.max(0, item.quantity + delta) }
          : item,
      ),
    );
  };

  const handleSendAdjusted = () => {
    const validItems = items.filter((item) => item.quantity > 0);
    if (validItems.length === 0) return;

    adjustOrderQuantities(order.id, validItems, selectedReason);
    router.replace({
      pathname: "/(wholesaler)/orders/[id]",
      params: { id: order.id },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <BackButton label="Cancel" />
        <Text style={styles.topBarTitle}>Adjust Quantities</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subtitle}>
          Update available quantities for {order.retailerName} ({order.id}).
        </Text>

        {/* Order Items with Stepper Controls */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Order Items</Text>

          {items.map((item) => (
            <View key={item.id} style={styles.itemBlock}>
              <View style={styles.itemHeader}>
                <View style={styles.itemCopy}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemMeta}>
                    {item.packLabel} • {formatCurrency(item.unitPrice)} / unit
                  </Text>
                </View>

                <Text style={styles.subtotalText}>
                  Subtotal: {formatCurrency(item.quantity * item.unitPrice)}
                </Text>
              </View>

              <View style={styles.stepperRow}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  style={styles.stepperButton}
                  onPress={() => changeQty(item.id, -1)}
                >
                  <Ionicons name="remove" size={18} color={colors.text} />
                </TouchableOpacity>

                <Text style={styles.qtyValue}>{item.quantity}</Text>

                <TouchableOpacity
                  activeOpacity={0.75}
                  style={styles.stepperButton}
                  onPress={() => changeQty(item.id, 1)}
                >
                  <Ionicons name="add" size={18} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Reason for Adjustment */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>
            Reason for Adjustment (Optional)
          </Text>
          <View style={styles.chipsRow}>
            {ADJUSTMENT_REASONS.map((reason) => {
              const selected = selectedReason === reason;
              return (
                <TouchableOpacity
                  key={reason}
                  activeOpacity={0.8}
                  style={[styles.chip, selected && styles.chipActive]}
                  onPress={() => setSelectedReason(reason)}
                >
                  <Text
                    style={[styles.chipText, selected && styles.chipTextActive]}
                  >
                    {reason}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Updated Order Summary Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Updated Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Original Total</Text>
            <Text style={styles.summaryOld}>
              {formatCurrency(originalTotal)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabelBold}>New Total</Text>
            <Text style={styles.summaryNew}>
              {formatCurrency(adjustedTotal)}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <AppButton
            title="Send Adjusted Order"
            variant="accent"
            disabled={adjustedTotal <= 0}
            onPress={handleSendAdjusted}
          />
          <AppButton
            title="Cancel"
            variant="secondary"
            onPress={() => router.back()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyWrap: {
    flex: 1,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  emptyText: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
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
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.lg,
  },
  subtitle: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardHeading: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  itemBlock: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  itemHeader: {
    gap: 4,
  },
  itemCopy: {
    gap: 2,
  },
  itemName: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  itemMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  subtotalText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  stepperButton: {
    width: 38,
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyValue: {
    minWidth: 32,
    textAlign: "center",
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.white,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
  },
  summaryOld: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
    textDecorationLine: "line-through",
  },
  summaryLabelBold: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  summaryNew: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  actions: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
});
