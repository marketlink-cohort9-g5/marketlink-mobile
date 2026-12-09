import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useMemo } from "react";
import {
  Image,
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
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/format";

/**
 * Wholesaler Home / Dashboard screen:
 * - Shows onboarding Wholesaler Dashboard when products & orders are empty.
 * - Shows active 4-KPI Wholesaler Home once products/orders or demo data exist.
 */
export default function WholesalerHomeScreen() {
  const {
    profile,
    verificationStatus,
    products,
    orders,
    simulateIncomingOrder,
    loadDemoData,
    clearDemoData,
  } = useWholesaler();

  const publishedProducts = useMemo(
    () => products.filter((item) => !item.isDraft),
    [products],
  );

  const pendingOrdersCount = useMemo(
    () => orders.filter((order) => order.status === "Pending").length,
    [orders],
  );

  const readyOrdersCount = useMemo(
    () => orders.filter((order) => order.status === "Confirmed").length,
    [orders],
  );

  const completedOrders = useMemo(
    () => orders.filter((order) => order.status === "Completed"),
    [orders],
  );

  const completedRevenue = useMemo(
    () =>
      completedOrders.reduce(
        (sum, order) =>
          sum +
          order.items.reduce(
            (itemSum, line) => itemSum + line.quantity * line.unitPrice,
            0,
          ),
        0,
      ),
    [completedOrders],
  );

  const isEmpty = products.length === 0 && orders.length === 0;
  const recentOrders = orders.slice(0, 3);
  const firstName = profile.businessName.replace(/\s+Stores?$/i, "");

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={[styles.scrollView, isEmpty && styles.scrollWhite]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {isEmpty ? (
          <>
            {/* Empty Onboarding Header: Notification + tiny Demo pill + MarketLink Logo */}
            <View style={styles.topHeader}>
              <View style={styles.headerLeftCluster}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.notificationButton}
                  onPress={() =>
                    AppAlert.alert(
                      "Notifications",
                      "All caught up! No new notifications.",
                    )
                  }
                >
                  <Ionicons
                    name="notifications-outline"
                    size={18}
                    color={colors.text}
                  />
                </TouchableOpacity>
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
                  <Text style={styles.tinyDemoText}>Demo</Text>
                </TouchableOpacity>
              </View>

              <Image
                source={require("@/assets/images/marketlink/logo.png")}
                style={styles.headerLogo}
                resizeMode="contain"
              />
            </View>

            {/* Wholesaler Dashboard Greeting */}
            <View style={styles.greetingSection}>
              <Text style={styles.dashboardTitle}>Welcome {firstName}!</Text>
              <Text style={styles.greetingSubtitle}>
                Let&apos;s get your wholesale business ready to sell.
              </Text>
            </View>

            {verificationStatus !== "approved" ? (
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.pendingBanner}
                onPress={() => router.push("/(wholesaler)/pending-verification")}
              >
                <Text style={styles.pendingBannerTitle}>
                  Verification: {verificationStatus.toUpperCase()} — Review
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={colors.warning}
                />
              </TouchableOpacity>
            ) : null}

            {/* Getting Started / Verified Card */}
            <View style={styles.verifiedCard}>
              <View style={styles.gettingStartedPill}>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={13}
                  color={colors.white}
                />
                <Text style={styles.gettingStartedText}>Getting Started</Text>
              </View>

              <Text style={styles.verifiedTitle}>
                Your Business is Verified!
              </Text>
              <Text style={styles.verifiedSubtitle}>
                Add your first products to start selling to retailers.
              </Text>

              <View style={styles.verifiedCtaWrap}>
                <AppButton
                  title="Add Your First Product"
                  variant="accent"
                  onPress={() => router.push("/(wholesaler)/add-product")}
                />
              </View>
            </View>

            {/* Quick Actions */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                <TouchableOpacity
                  activeOpacity={0.75}
                  style={styles.seeAllButton}
                  onPress={() => router.push("/(wholesaler)/(tabs)/products")}
                >
                  <Text style={styles.seeAllLink}>See all</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.quickTilesRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.quickTile}
                  onPress={() => router.push("/(wholesaler)/add-product")}
                >
                  <Ionicons
                    name="cube-outline"
                    size={26}
                    color={colors.primary}
                  />
                  <Text style={styles.quickTileLabel}>Add{"\n"}Products</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.quickTile}
                  onPress={() => router.push("/(wholesaler)/prices-stock")}
                >
                  <Ionicons
                    name="grid-outline"
                    size={26}
                    color={colors.text}
                  />
                  <Text style={styles.quickTileLabel}>
                    Manage{"\n"}Products
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.quickTile}
                  onPress={() => router.push("/(wholesaler)/(tabs)/orders")}
                >
                  <Ionicons
                    name="receipt-outline"
                    size={26}
                    color={colors.text}
                  />
                  <Text style={styles.quickTileLabel}>View{"\n"}Orders</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Empty Placeholders */}
            <View style={styles.emptyCard}>
              <Ionicons name="cube-outline" size={26} color={colors.text} />
              <Text style={styles.emptyTitle}>
                Your Products will appear here
              </Text>
              <Text style={styles.emptySubtitle}>
                You haven&apos;t added any products yet.
              </Text>
            </View>

            <View style={styles.emptyCard}>
              <Ionicons name="receipt-outline" size={26} color={colors.text} />
              <Text style={styles.emptyTitle}>No Orders yet</Text>
              <Text style={styles.emptySubtitle}>
                Orders from retailers will appear here.
              </Text>
            </View>
          </>
        ) : (
          <>
            {/* Active Wholesaler Home Top Bar: MarketLink Logo + Verified Badge + Bell */}
            <View style={styles.topHeader}>
              <Image
                source={require("@/assets/images/marketlink/logo.png")}
                style={styles.headerLogo}
                resizeMode="contain"
              />

              <View style={styles.headerRightCluster}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.verifiedPill}
                  onPress={() =>
                    router.push("/(wholesaler)/verification-details")
                  }
                >
                  <Ionicons name="checkmark-circle" size={12} color="#004f35" />
                  <Text style={styles.verifiedPillText}>
                    {verificationStatus === "approved"
                      ? "Verified Wholesaler"
                      : verificationStatus.toUpperCase()}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.notificationButton}
                  onPress={() =>
                    AppAlert.alert(
                      "Notifications",
                      pendingOrdersCount > 0
                        ? `You have ${pendingOrdersCount} pending order(s) waiting for confirmation.`
                        : "All caught up! No new notifications.",
                    )
                  }
                >
                  <Ionicons
                    name="notifications-outline"
                    size={18}
                    color={colors.text}
                  />
                  {pendingOrdersCount > 0 ? (
                    <View style={styles.notifDot} />
                  ) : null}
                </TouchableOpacity>
              </View>
            </View>

            {/* Active Greeting */}
            <View style={styles.greetingSection}>
              <Text style={styles.activeTitle}>
                Welcome, {profile.businessName}
              </Text>
              <View style={styles.locationRow}>
                <Ionicons
                  name="location-outline"
                  size={13}
                  color={colors.textSecondary}
                />
                <Text style={styles.greetingSubtitle}>
                  {profile.marketArea} • {profile.stallAddress}
                </Text>
              </View>
            </View>

            {/* 2x2 KPI Grid */}
            <View style={styles.kpiGrid}>
              <View style={styles.kpiRow}>
                <View style={styles.kpiCard}>
                  <View style={styles.kpiTopRow}>
                    <Text style={styles.kpiLabel}>Pending Orders</Text>
                    <Ionicons
                      name="time-outline"
                      size={15}
                      color={colors.warning}
                    />
                  </View>
                  <Text style={styles.kpiValue}>{pendingOrdersCount}</Text>
                  <View style={styles.kpiBadgeAmber}>
                    <Text style={styles.kpiBadgeAmberText}>
                      {pendingOrdersCount > 0 ? "Action Needed" : "None pending"}
                    </Text>
                  </View>
                </View>

                <View style={styles.kpiCard}>
                  <View style={styles.kpiTopRow}>
                    <Text style={styles.kpiLabel}>Ready for Pickup</Text>
                    <Ionicons
                      name="cube-outline"
                      size={15}
                      color={colors.primary}
                    />
                  </View>
                  <Text style={styles.kpiValue}>{readyOrdersCount}</Text>
                  <View style={styles.kpiBadgeBlue}>
                    <Text style={styles.kpiBadgeBlueText}>
                      {readyOrdersCount > 0 ? "Ready now" : "All clear"}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.kpiRow}>
                <View style={styles.kpiCard}>
                  <View style={styles.kpiTopRow}>
                    <Text style={styles.kpiLabel}>Active Products</Text>
                    <Ionicons
                      name="albums-outline"
                      size={15}
                      color={colors.textSecondary}
                    />
                  </View>
                  <Text style={styles.kpiValue}>
                    {publishedProducts.length}
                  </Text>
                  <Text style={styles.kpiSubtext}>In store catalogue</Text>
                </View>

                <View style={styles.kpiCard}>
                  <View style={styles.kpiTopRow}>
                    <Text style={styles.kpiLabel}>Completed This Week</Text>
                    <Ionicons
                      name="checkmark-done-outline"
                      size={15}
                      color="#004f35"
                    />
                  </View>
                  <Text style={styles.kpiValue}>{completedOrders.length}</Text>
                  <Text style={styles.kpiSubtext}>
                    {formatCurrency(completedRevenue)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Horizontal 3 Action Buttons */}
            <View style={styles.activeActionsRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.addProductActionBtn}
                onPress={() => router.push("/(wholesaler)/add-product")}
              >
                <Text style={styles.addProductActionText}>+ Add Product</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.outlineActionBtn}
                onPress={() => router.push("/(wholesaler)/prices-stock")}
              >
                <Text style={styles.outlineActionText}>Manage Products</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.outlineActionBtn}
                onPress={() => router.push("/(wholesaler)/(tabs)/orders")}
              >
                <Text style={styles.outlineActionText}>View Orders</Text>
              </TouchableOpacity>
            </View>

            {/* Recent Orders */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Orders</Text>
                <TouchableOpacity
                  activeOpacity={0.75}
                  style={styles.seeAllButton}
                  onPress={() => router.push("/(wholesaler)/(tabs)/orders")}
                >
                  <Text style={styles.seeAllLink}>See all</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>

              {recentOrders.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyTitle}>No Orders yet</Text>
                  <Text style={styles.emptySubtitle}>
                    Tap &quot;+ Order&quot; below to test incoming orders.
                  </Text>
                </View>
              ) : (
                <View style={styles.orderList}>
                  {recentOrders.map((order) => {
                    const orderTotal = order.items.reduce(
                      (sum, line) => sum + line.quantity * line.unitPrice,
                      0,
                    );
                    const badgeLabel =
                      order.status === "Confirmed"
                        ? "Ready for Pickup"
                        : order.status;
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
                            <Text style={styles.orderIdText}>
                              Order #{order.id}
                            </Text>
                            <Text style={styles.orderRetailer}>
                              {order.retailerName}
                            </Text>
                          </View>

                          <View
                            style={[
                              styles.statusBadge,
                              order.status === "Confirmed" &&
                                styles.badgeConfirmed,
                              order.status === "Completed" &&
                                styles.badgeCompleted,
                              order.status === "Declined" &&
                                styles.badgeDeclined,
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
                              {badgeLabel}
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
                          <Text style={styles.viewOrderLink}>
                            {order.status === "Pending"
                              ? "Review Order ›"
                              : "View Details ›"}
                          </Text>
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
              <Ionicons
                name="refresh-circle-outline"
                size={20}
                color={colors.primary}
              />
              <View style={styles.reminderCopy}>
                <Text style={styles.reminderSubtitle}>
                  Confirm your prices to keep your listings fresh
                </Text>
                <Text style={styles.reminderLink}>Review Prices ›</Text>
              </View>
            </TouchableOpacity>

            {/* Compact Testing Controls */}
            <View style={styles.tinyControlsRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.tinyDemoPill}
                onPress={() => {
                  const created = simulateIncomingOrder();
                  AppAlert.alert(
                    "Order Added",
                    `#${created.id} from ${created.retailerName} added.`,
                  );
                }}
              >
                <Ionicons name="add" size={12} color={colors.primary} />
                <Text style={styles.tinyDemoText}>Order</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.tinyResetPill}
                onPress={clearDemoData}
              >
                <Text style={styles.tinyResetText}>Clear Demo</Text>
              </TouchableOpacity>
            </View>
          </>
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
  scrollView: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  scrollWhite: {
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  headerLeftCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  headerRightCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  headerLogo: {
    width: 112,
    height: 32,
  },
  verifiedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#d1fae5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedPillText: {
    fontSize: 10.5,
    fontWeight: typography.fontWeight.semiBold,
    color: "#004f35",
  },
  notificationButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.accent,
  },
  tinyControlsRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: spacing.xs,
  },
  tinyDemoPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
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
  tinyResetPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  tinyResetText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
  },
  greetingSection: {
    gap: 3,
  },
  dashboardTitle: {
    fontSize: 25,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  activeTitle: {
    fontSize: 20,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  greetingSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  pendingBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.warningLight,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  pendingBannerTitle: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.warning,
  },
  verifiedCard: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1.5,
    borderColor: "#93c5fd",
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  gettingStartedPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    marginBottom: 4,
  },
  gettingStartedText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.white,
  },
  verifiedTitle: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  verifiedSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  verifiedCtaWrap: {
    marginTop: spacing.sm,
  },
  kpiGrid: {
    gap: spacing.sm,
  },
  kpiRow: {
    flexDirection: "row",
    gap: spacing.sm,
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
  kpiTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },
  kpiLabel: {
    fontSize: 11.5,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.medium,
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  kpiSubtext: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  kpiBadgeAmber: {
    alignSelf: "flex-start",
    backgroundColor: "#fef3c7",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  kpiBadgeAmberText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.warning,
  },
  kpiBadgeBlue: {
    alignSelf: "flex-start",
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  kpiBadgeBlueText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  activeActionsRow: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  addProductActionBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  addProductActionText: {
    fontSize: 11.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  outlineActionBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  outlineActionText: {
    fontSize: 11.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  section: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAllLink: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  quickTilesRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  quickTile: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  quickTileLabel: {
    fontSize: 12.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
    textAlign: "center",
    lineHeight: 17,
  },
  emptyCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: "center",
    gap: 5,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: colors.textSecondary,
    textAlign: "center",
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
    gap: 4,
  },
  orderTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  orderTitleGroup: {
    flex: 1,
    gap: 1,
  },
  orderIdText: {
    fontSize: 11.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  orderRetailer: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  statusBadge: {
    backgroundColor: "#fef3c7",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.warning,
  },
  badgeConfirmed: {
    backgroundColor: colors.primaryLight,
  },
  badgeConfirmedText: {
    color: colors.primary,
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
  orderItemsSummary: {
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  orderBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  orderAmount: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  viewOrderLink: {
    fontSize: 12.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  reminderCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 12,
    padding: spacing.md,
  },
  reminderCopy: {
    flex: 1,
    gap: 2,
  },
  reminderSubtitle: {
    fontSize: 12.5,
    color: colors.text,
    fontWeight: typography.fontWeight.medium,
  },
  reminderLink: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
});
