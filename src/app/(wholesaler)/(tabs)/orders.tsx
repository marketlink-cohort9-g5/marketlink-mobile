import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  useWholesaler,
  type WholesalerOrderStatus,
} from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { formatCurrency } from "@/utils/format";

type OrderFilter = "All" | WholesalerOrderStatus;

const ORDER_FILTERS: OrderFilter[] = [
  "All",
  "Pending",
  "Confirmed",
  "Adjusted",
  "Completed",
  "Declined",
];

/**
 * Wholesaler incoming orders queue matching Figma Orders Retailer.
 */
export default function WholesalerOrdersTabScreen() {
  const { orders, confirmOrder, simulateIncomingOrder } = useWholesaler();
  const [query, setQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<OrderFilter>("All");

  const counts = useMemo(() => {
    const map: Record<OrderFilter, number> = {
      All: orders.length,
      Pending: 0,
      Confirmed: 0,
      Adjusted: 0,
      Completed: 0,
      Declined: 0,
    };
    for (const order of orders) {
      map[order.status] += 1;
    }
    return map;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (selectedFilter !== "All" && order.status !== selectedFilter) {
        return false;
      }
      if (!normalized) return true;
      return (
        order.id.toLowerCase().includes(normalized) ||
        order.retailerName.toLowerCase().includes(normalized)
      );
    });
  }, [orders, query, selectedFilter]);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.simulateButton}
          onPress={() => simulateIncomingOrder()}
        >
          <Ionicons name="add-circle-outline" size={16} color={colors.primary} />
          <Text style={styles.simulateText}>Simulate Order</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Search by Order ID or retailer */}
        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={20}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by Order ID or retailer..."
            placeholderTextColor={colors.textLight}
            value={query}
            onChangeText={setQuery}
          />
        </View>

        {/* Status Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {ORDER_FILTERS.map((filter) => {
            const active = selectedFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                activeOpacity={0.8}
                style={[styles.filterPill, active && styles.filterPillActive]}
                onPress={() => setSelectedFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    active && styles.filterPillTextActive,
                  ]}
                >
                  {filter} ({counts[filter]})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {filteredOrders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No orders match this filter</Text>
            <Text style={styles.emptySubtitle}>
              Tap &quot;Simulate Order&quot; above to generate a test retailer order.
            </Text>
          </View>
        ) : (
          <View style={styles.orderList}>
            {filteredOrders.map((order) => {
              const total = order.items.reduce(
                (sum, item) => sum + item.quantity * item.unitPrice,
                0,
              );
              const itemsText = order.items
                .map((item) => `${item.name} (${item.quantity})`)
                .join(", ");

              return (
                <View key={order.id} style={styles.orderCard}>
                  <View style={styles.orderTopRow}>
                    <View style={styles.orderTitleGroup}>
                      <Text style={styles.orderId}>{order.id}</Text>
                      <Text style={styles.retailerName}>
                        {order.retailerName}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        order.status === "Confirmed" && styles.badgeConfirmed,
                        order.status === "Adjusted" && styles.badgeAdjusted,
                        order.status === "Completed" && styles.badgeCompleted,
                        order.status === "Declined" && styles.badgeDeclined,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          order.status === "Confirmed" &&
                            styles.badgeConfirmedText,
                          order.status === "Adjusted" &&
                            styles.badgeAdjustedText,
                          order.status === "Completed" &&
                            styles.badgeCompletedText,
                          order.status === "Declined" &&
                            styles.badgeDeclinedText,
                        ]}
                      >
                        {order.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.itemsText} numberOfLines={2}>
                    {itemsText}
                  </Text>

                  <View style={styles.metaRow}>
                    <Text style={styles.totalAmount}>
                      {formatCurrency(total)}
                    </Text>
                    <Text style={styles.fulfillmentText}>
                      {order.fulfillmentType} • {order.updatedLabel}
                    </Text>
                  </View>

                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={styles.detailsButton}
                      onPress={() =>
                        router.push({
                          pathname: "/(wholesaler)/orders/[id]",
                          params: { id: order.id },
                        })
                      }
                    >
                      <Text style={styles.detailsButtonText}>View Details</Text>
                    </TouchableOpacity>

                    {order.status === "Pending" ? (
                      <TouchableOpacity
                        activeOpacity={0.85}
                        style={styles.confirmButton}
                        onPress={() => confirmOrder(order.id)}
                      >
                        <Text style={styles.confirmButtonText}>
                          Confirm Order
                        </Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  simulateButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.categorySurface,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: 8,
  },
  simulateText: {
    fontSize: 13,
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    height: 44,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  filterRow: {
    gap: spacing.sm,
  },
  filterPill: {
    height: 36,
    paddingHorizontal: spacing.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  filterPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  filterPillTextActive: {
    color: colors.white,
  },
  emptyCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.xl,
    gap: spacing.xs,
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  emptySubtitle: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
    textAlign: "center",
  },
  orderList: {
    gap: spacing.md,
  },
  orderCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
  },
  orderTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  orderTitleGroup: {
    flex: 1,
    gap: 2,
  },
  orderId: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  retailerName: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  statusBadge: {
    backgroundColor: colors.categorySurface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  badgeConfirmed: {
    backgroundColor: "#e6f6ee",
  },
  badgeConfirmedText: {
    color: "#004f35",
  },
  badgeAdjusted: {
    backgroundColor: "#fef3c7",
  },
  badgeAdjustedText: {
    color: colors.warning,
  },
  badgeCompleted: {
    backgroundColor: colors.surfaceMuted,
  },
  badgeCompletedText: {
    color: colors.textSecondary,
  },
  badgeDeclined: {
    backgroundColor: colors.warningLight,
  },
  badgeDeclinedText: {
    color: colors.error,
  },
  itemsText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalAmount: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  fulfillmentText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  cardActions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: 2,
  },
  detailsButton: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  detailsButtonText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  confirmButton: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
});
