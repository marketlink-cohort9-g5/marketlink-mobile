import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useMemo } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { formatCurrency } from "@/utils/format";

/**
 * Wholesaler home dashboard matching Figma Wholesaler Home & Wholesaler Dashboard.
 */
export default function WholesalerHomeScreen() {
  const { profile, verificationStatus, products, orders, simulateIncomingOrder } =
    useWholesaler();

  const publishedProducts = useMemo(
    () => products.filter((item) => !item.isDraft),
    [products],
  );

  const pendingOrdersCount = useMemo(
    () => orders.filter((order) => order.status === "Pending").length,
    [orders],
  );

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((order) => order.status !== "Declined")
        .reduce(
          (sum, order) =>
            sum +
            order.items.reduce(
              (itemSum, line) => itemSum + line.quantity * line.unitPrice,
              0,
            ),
          0,
        ),
    [orders],
  );

  const recentOrders = orders.slice(0, 3);

  const handleSimulateOrder = () => {
    const created = simulateIncomingOrder();
    Alert.alert(
      "New Order Simulated",
      `${created.id} from ${created.retailerName} has been added to your queue.`,
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.topHeader}>
        <View style={styles.headerBrand}>
          <Text style={styles.brandBadge}>MarketLink Wholesaler</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.notificationButton}
          onPress={() =>
            Alert.alert(
              "Notifications",
              pendingOrdersCount > 0
                ? `You have ${pendingOrdersCount} pending order(s) waiting for confirmation.`
                : "All caught up! No new notifications.",
            )
          }
        >
          <Ionicons
            name="notifications-outline"
            size={20}
            color={colors.text}
          />
          {pendingOrdersCount > 0 ? <View style={styles.notifDot} /> : null}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Wholesaler Greeting */}
        <View style={styles.greetingSection}>
          <Text style={styles.greetingTitle}>
            Welcome, {profile.businessName}
          </Text>
          <Text style={styles.greetingSubtitle}>
            {profile.marketArea} • {profile.stallAddress}
          </Text>
        </View>

        {/* Verification Status Callout if not yet approved */}
        {verificationStatus !== "approved" ? (
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.pendingBanner}
            onPress={() => router.push("/(wholesaler)/pending-verification")}
          >
            <View style={styles.pendingBannerCopy}>
              <Text style={styles.pendingBannerTitle}>
                Store Verification: {verificationStatus.toUpperCase()}
              </Text>
              <Text style={styles.pendingBannerSubtitle}>
                Tap to inspect or simulate verification approval
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.warning} />
          </TouchableOpacity>
        ) : null}

        {/* KPI Cards */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Orders</Text>
            <Text style={styles.kpiValue}>{orders.length}</Text>
            <Text style={styles.kpiHint}>
              {pendingOrdersCount} pending review
            </Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Order Volume</Text>
            <Text style={styles.kpiValue}>{formatCurrency(totalRevenue)}</Text>
            <Text style={styles.kpiHint}>
              {publishedProducts.length} active SKUs
            </Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <AppButton
            title="+ Add Product"
            variant="accent"
            onPress={() => router.push("/(wholesaler)/add-product")}
          />

          <View style={styles.secondaryActionsRow}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.secondaryActionButton}
              onPress={() => router.push("/(wholesaler)/prices-stock")}
            >
              <Ionicons name="pricetags-outline" size={18} color={colors.primary} />
              <Text style={styles.secondaryActionText}>Manage Products</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.secondaryActionButton}
              onPress={() => router.push("/(wholesaler)/(tabs)/orders")}
            >
              <Ionicons name="receipt-outline" size={18} color={colors.primary} />
              <Text style={styles.secondaryActionText}>View Orders</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Orders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Orders</Text>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => router.push("/(wholesaler)/(tabs)/orders")}
            >
              <Text style={styles.seeAllLink}>See all</Text>
            </TouchableOpacity>
          </View>

          {recentOrders.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No Orders yet</Text>
              <Text style={styles.emptySubtitle}>
                Orders from retailers will appear here.
              </Text>
            </View>
          ) : (
            <View style={styles.orderList}>
              {recentOrders.map((order) => {
                const orderTotal = order.items.reduce(
                  (sum, line) => sum + line.quantity * line.unitPrice,
                  0,
                );
                return (
                  <TouchableOpacity
                    key={order.id}
                    activeOpacity={0.85}
                    style={styles.orderCard}
                    onPress={() =>
                      router.push({
                        pathname: "/(wholesaler)/orders/[id]",
                        params: { id: order.id },
                      })
                    }
                  >
                    <View style={styles.orderTopRow}>
                      <View style={styles.orderTitleGroup}>
                        <Text style={styles.orderRetailer}>
                          {order.retailerName}
                        </Text>
                        <Text style={styles.orderMeta}>
                          {order.id} • {order.updatedLabel}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.statusBadge,
                          order.status === "Confirmed" && styles.badgeConfirmed,
                          order.status === "Completed" && styles.badgeCompleted,
                          order.status === "Declined" && styles.badgeDeclined,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            order.status === "Confirmed" &&
                              styles.badgeConfirmedText,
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

                    <Text style={styles.orderItemsSummary} numberOfLines={1}>
                      {order.items.length} items (
                      {order.items.map((item) => item.name).join(", ")})
                    </Text>

                    <View style={styles.orderBottomRow}>
                      <Text style={styles.orderAmount}>
                        {formatCurrency(orderTotal)}
                      </Text>
                      <Text style={styles.viewOrderLink}>Review Order ›</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* Price Confirmation Reminder */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.reminderCard}
          onPress={() => router.push("/(wholesaler)/prices-stock")}
        >
          <View style={styles.reminderIcon}>
            <Ionicons name="time-outline" size={22} color={colors.primary} />
          </View>
          <View style={styles.reminderCopy}>
            <Text style={styles.reminderTitle}>
              Confirm Today&apos;s Prices & Stock
            </Text>
            <Text style={styles.reminderSubtitle}>
              Keep stock levels accurate so retailers see live availability.
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.textSecondary}
          />
        </TouchableOpacity>

        {/* Testing Helper */}
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.simulateOrderButton}
          onPress={handleSimulateOrder}
        >
          <Ionicons name="flask-outline" size={16} color={colors.primary} />
          <Text style={styles.simulateOrderText}>
            Simulate Incoming Retailer Order (Testing)
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    shadowColor: colors.black,
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  headerBrand: {
    backgroundColor: colors.categorySurface,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 16,
  },
  brandBadge: {
    fontSize: 13,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    position: "absolute",
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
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
  greetingSection: {
    gap: 4,
  },
  greetingTitle: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  greetingSubtitle: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
  },
  pendingBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.warningLight,
    borderRadius: 12,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  pendingBannerCopy: {
    flex: 1,
    gap: 2,
  },
  pendingBannerTitle: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.bold,
    color: colors.warning,
  },
  pendingBannerSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  kpiRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: 4,
  },
  kpiLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.medium,
  },
  kpiValue: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  kpiHint: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: typography.fontWeight.semiBold,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  seeAllLink: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  secondaryActionsRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  secondaryActionButton: {
    flex: 1,
    height: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  secondaryActionText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  emptyCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  emptyTitle: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  emptySubtitle: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
  },
  orderList: {
    gap: spacing.sm,
  },
  orderCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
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
  orderRetailer: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  orderMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusBadge: {
    backgroundColor: colors.categorySurface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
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
  orderItemsSummary: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  orderBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  orderAmount: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  viewOrderLink: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  reminderCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.categorySurface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
  },
  reminderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  reminderCopy: {
    flex: 1,
    gap: 2,
  },
  reminderTitle: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  reminderSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  simulateOrderButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  simulateOrderText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
});
