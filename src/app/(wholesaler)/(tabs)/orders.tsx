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

import { BackButton } from "@/components/ui/BackButton";
import {
  useWholesaler,
  type WholesalerOrderStatus,
} from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/format";

type OrderFilter = "All" | "Pending" | "Ready" | "Completed" | "Adjusted" | "Declined";

const ORDER_FILTERS: OrderFilter[] = [
  "All",
  "Pending",
  "Ready",
  "Completed",
  "Adjusted",
  "Declined",
];

function getFilterMatchStatus(filter: OrderFilter): WholesalerOrderStatus | null {
  if (filter === "All") return null;
  if (filter === "Ready") return "Confirmed";
  return filter;
}

/**
 * Wholesaler incoming orders queue matching Figma Orders Retailer.
 */
export default function WholesalerOrdersTabScreen() {
  const {
    orders,
    confirmOrder,
    completeOrder,
    simulateIncomingOrder,
    loadDemoData,
  } = useWholesaler();
  const [query, setQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<OrderFilter>("All");

  const counts = useMemo(() => {
    const map: Record<OrderFilter, number> = {
      All: orders.length,
      Pending: 0,
      Ready: 0,
      Completed: 0,
      Adjusted: 0,
      Declined: 0,
    };
    for (const order of orders) {
      if (order.status === "Confirmed") {
        map.Ready += 1;
      } else {
        map[order.status] += 1;
      }
    }
    return map;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const targetStatus = getFilterMatchStatus(selectedFilter);
    return orders.filter((order) => {
      if (targetStatus && order.status !== targetStatus) {
        return false;
      }
      if (!normalized) return true;
      return (
        order.id.toLowerCase().includes(normalized) ||
        order.retailerName.toLowerCase().includes(normalized)
      );
    });
  }, [orders, query, selectedFilter]);

  const handleRefreshOrSimulate = () => {
    const created = simulateIncomingOrder();
    AppAlert.alert(
      "Orders Refreshed",
      `New incoming test order ${created.id} from ${created.retailerName} added to your queue.`,
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <BackButton
          label="Back"
          onPress={() => router.replace("/(wholesaler)/(tabs)/home")}
        />
        <Text style={styles.headerTitle}>Orders</Text>

        <TouchableOpacity
          activeOpacity={0.8}
          hitSlop={8}
          style={styles.refreshButton}
          onPress={handleRefreshOrSimulate}
        >
          <Ionicons name="refresh-outline" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Search by order ID or retailer */}
        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by order ID or retailer..."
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
            <Text style={styles.emptyTitle}>
              {orders.length === 0
                ? "No orders yet"
                : "No orders match this filter"}
            </Text>
            <Text style={styles.emptySubtitle}>
              {orders.length === 0
                ? "Orders from retailers will appear here."
                : "Try another search or filter."}
            </Text>
            {orders.length === 0 ? (
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.tinyDemoPill}
                onPress={loadDemoData}
              >
                <Ionicons
                  name="sparkles-outline"
                  size={11}
                  color={colors.primary}
                />
                <Text style={styles.tinyDemoText}>Load Demo</Text>
              </TouchableOpacity>
            ) : null}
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
              const statusText =
                order.status === "Confirmed"
                  ? "Ready for Pickup"
                  : order.status;

              return (
                <View key={order.id} style={styles.orderCard}>
                  <View style={styles.orderTopRow}>
                    <Text style={styles.orderId}>#{order.id}</Text>

                    <View
                      style={[
                        styles.statusBadge,
                        order.status === "Pending" && styles.badgePending,
                        order.status === "Confirmed" && styles.badgeConfirmed,
                        order.status === "Adjusted" && styles.badgeAdjusted,
                        order.status === "Completed" && styles.badgeCompleted,
                        order.status === "Declined" && styles.badgeDeclined,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          order.status === "Pending" && styles.badgePendingText,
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
                        {statusText}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.retailerLine} numberOfLines={1}>
                    <Text style={styles.retailerName}>
                      {order.retailerName}
                    </Text>
                    <Text style={styles.retailerLocation}>
                      {" "}
                      • {order.retailerAddress}
                    </Text>
                  </Text>

                  <Text style={styles.itemsText} numberOfLines={2}>
                    {itemsText}
                  </Text>

                  <View style={styles.cardBottomDivider} />

                  <View style={styles.cardBottomRow}>
                    <Text style={styles.totalAmount}>
                      {formatCurrency(total)}
                    </Text>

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
                        <Text style={styles.detailsButtonText}>
                          View{"\n"}Details
                        </Text>
                      </TouchableOpacity>

                      {order.status === "Pending" ? (
                        <TouchableOpacity
                          activeOpacity={0.85}
                          style={styles.confirmButton}
                          onPress={() => confirmOrder(order.id)}
                        >
                          <Text style={styles.confirmButtonText}>
                            Confirm{"\n"}Order
                          </Text>
                        </TouchableOpacity>
                      ) : null}

                      {order.status === "Confirmed" ? (
                        <TouchableOpacity
                          activeOpacity={0.85}
                          style={styles.confirmButton}
                          onPress={() => completeOrder(order.id)}
                        >
                          <Text style={styles.confirmButtonText}>
                            Mark{"\n"}Picked Up
                          </Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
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
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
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
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.white,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.caption,
    color: colors.text,
  },
  filterRow: {
    gap: spacing.sm,
  },
  filterPill: {
    height: 34,
    paddingHorizontal: spacing.md,
    borderRadius: 17,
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
    fontSize: 12.5,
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
    gap: 6,
  },
  orderTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  orderId: {
    fontSize: 13,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  retailerLine: {
    fontSize: 13.5,
  },
  retailerName: {
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  retailerLocation: {
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.regular,
  },
  statusBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  badgePending: {
    backgroundColor: "#fef3c7",
  },
  badgePendingText: {
    color: colors.warning,
  },
  badgeConfirmed: {
    backgroundColor: colors.primaryLight,
  },
  badgeConfirmedText: {
    color: colors.primary,
  },
  badgeAdjusted: {
    backgroundColor: "#fef3c7",
  },
  badgeAdjustedText: {
    color: colors.warning,
  },
  badgeCompleted: {
    backgroundColor: colors.primaryLight,
  },
  badgeCompletedText: {
    color: colors.primary,
  },
  badgeDeclined: {
    backgroundColor: colors.warningLight,
  },
  badgeDeclinedText: {
    color: colors.error,
  },
  itemsText: {
    fontSize: 12.5,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  cardBottomDivider: {
    height: 1,
    backgroundColor: "#eef2ef",
    marginVertical: 4,
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  cardActions: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  detailsButton: {
    minWidth: 74,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  detailsButtonText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
    textAlign: "center",
    lineHeight: 15,
  },
  confirmButton: {
    minWidth: 80,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmButtonText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
    textAlign: "center",
    lineHeight: 15,
  },
  tinyDemoPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    backgroundColor: colors.primaryLight,
  },
  tinyDemoText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
});
