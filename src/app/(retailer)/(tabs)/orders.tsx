import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import {
  useRetailer,
  type RetailerOrderStage,
} from "@/context/RetailerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { formatCurrency } from "@/utils/formatCurrency";

type OrderFilter = "All" | RetailerOrderStage;

const FILTERS: { id: OrderFilter; label: string }[] = [
  { id: "All", label: "All" },
  { id: "confirmed", label: "Confirmed" },
  { id: "packed", label: "Ready" },
  { id: "picked_up", label: "Picked Up" },
  { id: "partial", label: "Partial" },
  { id: "delayed", label: "Delayed" },
  { id: "declined", label: "Declined" },
];

const STAGE_BADGE: Record<
  RetailerOrderStage,
  { label: string; bg: string; fg: string }
> = {
  confirmed: { label: "Payment Confirmed", bg: colors.primaryLight, fg: colors.primary },
  packed: { label: "Ready for Pickup", bg: "#dbeafe", fg: colors.primaryDark },
  picked_up: { label: "Picked Up", bg: "#dcfce7", fg: "#15803d" },
  partial: { label: "Partial Stock", bg: "#fef3c7", fg: "#b45309" },
  delayed: { label: "Delayed", bg: "#ffedd5", fg: "#c2410c" },
  declined: { label: "Declined", bg: colors.warningLight, fg: colors.error },
};

/**
 * Retailer Orders tab linking into every Figma order fulfilment/exception screen.
 */
export default function RetailerOrdersTabScreen() {
  const { orders } = useRetailer();
  const [filter, setFilter] = useState<OrderFilter>("All");

  const filtered = useMemo(() => {
    if (filter === "All") return orders;
    return orders.filter((order) => order.stage === filter);
  }, [filter, orders]);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <RetailerHeader />

      <View style={styles.headerBlock}>
        <Text style={styles.heading}>Your Orders</Text>
        <Text style={styles.subtitle}>
          Track payments, pickup PINs, delays, and fulfilment updates.
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.8}
                style={[styles.filterPill, active && styles.filterPillActive]}
                onPress={() => setFilter(item.id)}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((order) => {
          const badge = STAGE_BADGE[order.stage];
          const subtotal = order.items.reduce(
            (sum, line) =>
              sum +
              (line.availableQuantity ?? line.quantity) * line.unitPrice,
            0,
          );
          const total = subtotal + order.deliveryFee;

          return (
            <TouchableOpacity
              key={order.id}
              activeOpacity={0.85}
              style={styles.orderCard}
              onPress={() =>
                router.push({
                  pathname: "/(retailer)/order/[id]",
                  params: { id: order.id },
                })
              }
            >
              <View style={styles.cardTopRow}>
                <View>
                  <Text style={styles.orderId}>Order #{order.id}</Text>
                  <Text style={styles.orderTime}>{order.createdAtLabel}</Text>
                </View>

                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.badgeText, { color: badge.fg }]}>
                    {badge.label}
                  </Text>
                </View>
              </View>

              <View style={styles.supplierRow}>
                <Ionicons
                  name="storefront-outline"
                  size={15}
                  color={colors.primary}
                />
                <Text style={styles.supplierName}>
                  {order.wholesalerName} • {order.wholesalerStall}
                </Text>
              </View>

              <Text style={styles.itemsSummary} numberOfLines={2}>
                {order.items
                  .map(
                    (line) =>
                      `${line.name} (${line.availableQuantity ?? line.quantity})`,
                  )
                  .join(", ")}
              </Text>

              <View style={styles.cardFooter}>
                <View>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
                </View>

                <View style={styles.ctaPill}>
                  <Text style={styles.ctaText}>View Details</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={14}
                    color={colors.primary}
                  />
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  headerBlock: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.xs,
  },
  heading: {
    fontSize: 22,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
  },
  filterRow: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  filterPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: colors.white,
  },
  scrollView: {
    flex: 1,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
    maxWidth: 520,
    width: "100%",
    alignSelf: "center",
  },
  orderCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  orderId: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  orderTime: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
  },
  supplierRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  supplierName: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  itemsSummary: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    marginTop: 2,
  },
  totalLabel: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  ctaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
  },
  ctaText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
});
