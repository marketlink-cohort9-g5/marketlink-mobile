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
  "Partial stock available",
  "Out of stock",
  "Damaged stock",
] as const;

/**
 * Wholesaler order quantity adjustment screen matching Figma Adjust Quantities.
 */
export default function AdjustOrderQuantitiesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, adjustOrderQuantities } = useWholesaler();
  const order = orders.find((item) => item.id === id) ?? orders[0];

  const [items, setItems] = useState(() =>
    order
      ? order.items.map((item) => ({
          ...item,
          originalQuantity: item.originalQuantity ?? item.quantity,
        }))
      : [],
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

  const originalTotal = items.reduce(
    (sum, item) => sum + (item.originalQuantity ?? item.quantity) * item.unitPrice,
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
        <BackButton label="Back" />
        <Text style={styles.topBarTitle}>Adjust Quantities</Text>
        <View style={styles.orderIdPill}>
          <Text style={styles.orderIdPillText}>Order #{order.id}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Buyer summary bar */}
        <View style={styles.buyerBar}>
          <Text style={styles.buyerText}>
            Buyer: <Text style={styles.buyerBold}>{order.retailerName}</Text>
          </Text>
          <Text style={styles.itemsCountText}>{items.length} items</Text>
        </View>

        {/* Blue Info Callout */}
        <View style={styles.infoBanner}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={colors.primary}
            style={styles.infoIcon}
          />
          <Text style={styles.infoText}>
            Adjust quantities if any item is out of stock. The retailer will be
            notified of the updated total.
          </Text>
        </View>

        {/* Individual Item Cards */}
        {items.map((item) => {
          const origQty = item.originalQuantity ?? item.quantity;
          const isAdjusted = item.quantity !== origQty;
          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.itemTopRow}>
                <View style={styles.itemCopy}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemMeta}>
                    Unit price: {formatCurrency(item.unitPrice)} /{" "}
                    {item.packLabel}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusTag,
                    isAdjusted ? styles.tagAdjusted : styles.tagFull,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusTagText,
                      isAdjusted ? styles.tagAdjustedText : styles.tagFullText,
                    ]}
                  >
                    {isAdjusted ? "Adjusted" : "Full stock"}
                  </Text>
                </View>
              </View>

              <View style={styles.itemDivider} />

              <View style={styles.itemBottomRow}>
                <View style={styles.itemStatsCol}>
                  <Text style={styles.requestedText}>
                    Requested: {origQty}
                  </Text>
                  <Text style={styles.subtotalLabel}>
                    Subtotal:{" "}
                    <Text style={styles.subtotalBold}>
                      {formatCurrency(item.quantity * item.unitPrice)}
                    </Text>
                  </Text>
                </View>

                <View style={styles.stepperBox}>
                  <TouchableOpacity
                    activeOpacity={0.75}
                    style={styles.stepperButton}
                    onPress={() => changeQty(item.id, -1)}
                  >
                    <Ionicons name="remove" size={16} color={colors.text} />
                  </TouchableOpacity>

                  <Text style={styles.qtyValue}>{item.quantity}</Text>

                  <TouchableOpacity
                    activeOpacity={0.75}
                    style={styles.stepperButton}
                    onPress={() => changeQty(item.id, 1)}
                  >
                    <Ionicons name="add" size={16} color={colors.text} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        })}

        {/* Reason for Adjustment */}
        <View style={styles.card}>
          <View style={styles.reasonHeaderRow}>
            <Text style={styles.cardHeading}>Reason for Adjustment</Text>
            <Text style={styles.optionalLabel}>Optional</Text>
          </View>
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
    gap: spacing.sm,
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  orderIdPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  orderIdPillText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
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
    gap: spacing.md,
  },
  buyerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  buyerText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  buyerBold: {
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  itemsCountText: {
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 12,
    padding: spacing.md,
  },
  infoIcon: {
    marginTop: 1,
  },
  infoText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.primary,
    lineHeight: 18,
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
  },
  itemTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  itemCopy: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 14.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  itemMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  tagFull: {
    backgroundColor: "#d1fae5",
  },
  tagAdjusted: {
    backgroundColor: "#fef3c7",
  },
  statusTagText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semiBold,
  },
  tagFullText: {
    color: "#004f35",
  },
  tagAdjustedText: {
    color: colors.warning,
  },
  itemDivider: {
    height: 1,
    backgroundColor: "#eef2ef",
  },
  itemBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  itemStatsCol: {
    gap: 2,
  },
  requestedText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  subtotalLabel: {
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  subtotalBold: {
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  stepperBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    paddingHorizontal: 4,
    paddingVertical: 3,
    gap: spacing.xs,
  },
  stepperButton: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyValue: {
    minWidth: 26,
    textAlign: "center",
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  reasonHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardHeading: {
    fontSize: 13.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  optionalLabel: {
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.primary,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  summaryOld: {
    fontSize: 13,
    color: colors.textSecondary,
    textDecorationLine: "line-through",
  },
  summaryLabelBold: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  summaryNew: {
    fontSize: 19,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  actions: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
});
