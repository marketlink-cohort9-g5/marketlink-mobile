import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useMemo } from "react";
import {
  Alert,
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
import { formatCurrency } from "@/utils/format";

/**
 * Wholesaler dashboard home screen matching Figma Wholesaler Dashboard.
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

  const recentOrders = orders.slice(0, 3);
  const firstName = profile.businessName.replace(/\s+Stores?$/i, "");

  const handleSimulateOrder = () => {
    const created = simulateIncomingOrder();
    Alert.alert(
      "New Order Simulated",
      `${created.id} from ${created.retailerName} has been added to your queue.`,
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top MarketLink Logo + Notification */}
        <View style={styles.topHeader}>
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
              size={19}
              color={colors.text}
            />
            {pendingOrdersCount > 0 ? <View style={styles.notifDot} /> : null}
          </TouchableOpacity>

          <Image
            source={require("@/assets/images/marketlink/logo.png")}
            style={styles.headerLogo}
            resizeMode="contain"
          />
        </View>

        {/* Wholesaler Greeting */}
        <View style={styles.greetingSection}>
          <Text style={styles.greetingTitle}>Welcome {firstName}!</Text>
          <Text style={styles.greetingSubtitle}>
            Let&apos;s get your wholesale business ready to sell.
          </Text>
        </View>

        {/* Verification Shortcut when not yet approved */}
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

        {/* Getting Started / Verified Hero Card */}
        <View style={styles.verifiedCard}>
          <View style={styles.gettingStartedPill}>
            <Ionicons
              name="checkmark-circle-outline"
              size={14}
              color={colors.white}
            />
            <Text style={styles.gettingStartedText}>Getting Started</Text>
          </View>

          <Text style={styles.verifiedTitle}>Your Business is Verified!</Text>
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
              <Ionicons name="grid-outline" size={26} color={colors.text} />
              <Text style={styles.quickTileLabel}>Manage{"\n"}Products</Text>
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

        {/* Your Products Preview or Empty State */}
        {publishedProducts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="cube-outline" size={26} color={colors.text} />
            <Text style={styles.emptyTitle}>Your Products will appear here</Text>
            <Text style={styles.emptySubtitle}>
              You haven&apos;t added any products yet.
            </Text>
          </View>
        ) : (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Your Products ({publishedProducts.length})
              </Text>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => router.push("/(wholesaler)/prices-stock")}
              >
                <Text style={styles.seeAllLink}>Edit Stock</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.compactCard}>
              {publishedProducts.slice(0, 2).map((item, idx) => (
                <View
                  key={item.id}
                  style={[
                    styles.productPreviewRow,
                    idx === 0 && publishedProducts.length > 1 && styles.rowDivider,
                  ]}
                >
                  <View style={styles.productPreviewCopy}>
                    <Text style={styles.productPreviewName}>{item.name}</Text>
                    <Text style={styles.productPreviewMeta}>
                      {item.packLabel} • Stock: {item.stock}
                    </Text>
                  </View>
                  <Text style={styles.productPreviewPrice}>
                    {formatCurrency(item.price)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Recent Orders Preview or Empty State */}
        {recentOrders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="receipt-outline" size={26} color={colors.text} />
            <Text style={styles.emptyTitle}>No Orders yet</Text>
            <Text style={styles.emptySubtitle}>
              Orders from retailers will appear here.
            </Text>
          </View>
        ) : (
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
                          #{order.id} • {order.updatedLabel}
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
                          {order.status === "Confirmed"
                            ? "Ready for Pickup"
                            : order.status}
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
          </View>
        )}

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
  scrollView: {
    flex: 1,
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
    gap: spacing.lg,
  },
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLogo: {
    width: 124,
    height: 36,
  },
  notificationButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  greetingSection: {
    gap: 4,
  },
  greetingTitle: {
    fontSize: 26,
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
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  seeAllLink: {
    fontSize: typography.fontSize.caption,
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
    padding: spacing.xl,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
  },
  compactCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  productPreviewRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: "#eef2ef",
  },
  productPreviewCopy: {
    flex: 1,
    gap: 2,
  },
  productPreviewName: {
    fontSize: 13.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  productPreviewMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  productPreviewPrice: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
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
    backgroundColor: "#fef3c7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 12,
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
