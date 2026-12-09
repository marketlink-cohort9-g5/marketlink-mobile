import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import {
  useRetailer,
  type RetailerOffer,
  type RetailerWholesaler,
} from "@/context/RetailerContext";
import { addToCart } from "@/store/slices/cartSlice";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/formatCurrency";

type SortMode = "lowest" | "nearest" | "stock";

interface ComparePricesViewProps {
  showBack?: boolean;
  initialProductId?: string;
}

/**
 * Shared Compare Wholesaler Prices view matching Figma Compare Wholesaler Prices frame.
 */
export function ComparePricesView({
  showBack = false,
  initialProductId,
}: ComparePricesViewProps) {
  const dispatch = useDispatch();
  const { products, offers, wholesalers } = useRetailer();
  const [selectedProductId, setSelectedProductId] = useState<string>(
    initialProductId || products[0]?.id || "prod-indomie",
  );
  const [sortMode, setSortMode] = useState<SortMode>("lowest");

  const activeProduct = useMemo(
    () =>
      products.find((item) => item.id === selectedProductId) ?? products[0],
    [products, selectedProductId],
  );

  const enrichedOffers = useMemo(() => {
    if (!activeProduct) return [];

    const rows = offers
      .filter((offer) => offer.productId === activeProduct.id)
      .map((offer) => ({
        offer,
        wholesaler: wholesalers.find((w) => w.id === offer.wholesalerId),
      }))
      .filter(
        (
          item,
        ): item is { offer: RetailerOffer; wholesaler: RetailerWholesaler } =>
          Boolean(item.wholesaler),
      );

    if (sortMode === "lowest") {
      return [...rows].sort((a, b) => a.offer.price - b.offer.price);
    }
    if (sortMode === "nearest") {
      return [...rows].sort(
        (a, b) => a.wholesaler.distanceKm - b.wholesaler.distanceKm,
      );
    }
    return [...rows].sort((a, b) => b.offer.stockCount - a.offer.stockCount);
  }, [activeProduct, offers, sortMode, wholesalers]);

  const stats = useMemo(() => {
    if (enrichedOffers.length === 0) {
      return { min: 0, max: 0, totalStock: 0 };
    }
    const prices = enrichedOffers.map((item) => item.offer.price);
    const totalStock = enrichedOffers.reduce(
      (sum, item) => sum + item.offer.stockCount,
      0,
    );
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
      totalStock,
    };
  }, [enrichedOffers]);

  const handleAddOffer = (
    offer: RetailerOffer,
    wholesaler: RetailerWholesaler,
  ) => {
    if (!activeProduct) return;

    dispatch(
      addToCart({
        id: offer.id,
        wholesalerId: wholesaler.id,
        storeProductId: offer.id,
        productName: activeProduct.name,
        packLabel: offer.packLabel,
        quantity: offer.moq,
        unitPrice: offer.price,
      }),
    );

    AppAlert.alert(
      "Added to Cart",
      `${offer.moq} × ${activeProduct.name} from ${wholesaler.name} added to your Restock Cart.`,
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <RetailerHeader
        showBack={showBack}
        title={showBack ? "Compare Prices" : undefined}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Switcher Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productChipsRow}
        >
          {products.map((product) => {
            const active = product.id === activeProduct?.id;
            return (
              <TouchableOpacity
                key={product.id}
                activeOpacity={0.8}
                style={[styles.productChip, active && styles.productChipActive]}
                onPress={() => setSelectedProductId(product.id)}
              >
                <Text
                  style={[
                    styles.productChipText,
                    active && styles.productChipTextActive,
                  ]}
                >
                  {product.name.split(" ").slice(0, 2).join(" ")}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Hero Product Summary Card */}
        {activeProduct ? (
          <View style={styles.summaryCard}>
            <View style={styles.summaryTopRow}>
              <View style={styles.summaryThumb}>
                <Image
                  source={activeProduct.image}
                  style={styles.summaryImage}
                  resizeMode="contain"
                />
              </View>

              <View style={styles.summaryCopy}>
                <View style={styles.supplierPill}>
                  <Text style={styles.supplierPillText}>
                    VERIFIED SUPPLIERS
                  </Text>
                </View>
                <Text style={styles.summaryTitle}>{activeProduct.name}</Text>
                <Text style={styles.summarySubtitle}>
                  {activeProduct.description}
                </Text>
              </View>
            </View>

            <View style={styles.statsStrip}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>PRICE RANGE</Text>
                <Text style={styles.statValue}>
                  {formatCurrency(stats.min)} – {formatCurrency(stats.max)}
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBoxRight}>
                <Text style={styles.statLabel}>TOTAL AVAILABLE</Text>
                <Text style={styles.statHighlight}>
                  {stats.totalStock} Cartons
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        {/* Sort Filter Pills */}
        <View style={styles.sortRow}>
          {[
            { id: "lowest" as const, label: "Lowest Price" },
            { id: "nearest" as const, label: "Nearest First" },
            { id: "stock" as const, label: "In Stock" },
          ].map((option) => {
            const active = sortMode === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                activeOpacity={0.8}
                style={[styles.sortPill, active && styles.sortPillActive]}
                onPress={() => setSortMode(option.id)}
              >
                <Text
                  style={[styles.sortText, active && styles.sortTextActive]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Wholesaler Offer Cards */}
        {enrichedOffers.map(({ offer, wholesaler }) => (
          <View key={offer.id} style={styles.offerCard}>
            <View style={styles.offerHeader}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.wholesalerNameWrap}
                onPress={() =>
                  router.push({
                    pathname: "/(retailer)/wholesaler/[id]",
                    params: { id: wholesaler.id },
                  })
                }
              >
                <Text style={styles.wholesalerName}>{wholesaler.name}</Text>
                <Ionicons
                  name="checkmark-circle"
                  size={15}
                  color={colors.primary}
                />
              </TouchableOpacity>

              {offer.badge ? (
                <View
                  style={[
                    styles.offerBadge,
                    offer.badge === "BEST PRICE"
                      ? styles.bestBadge
                      : styles.nearBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.offerBadgeText,
                      offer.badge === "BEST PRICE"
                        ? styles.bestBadgeText
                        : styles.nearBadgeText,
                    ]}
                  >
                    {offer.badge}
                  </Text>
                </View>
              ) : null}
            </View>

            <Text style={styles.wholesalerMeta}>
              {wholesaler.stall} • {wholesaler.market} • {wholesaler.distanceKm}{" "}
              km • ★ {wholesaler.rating.toFixed(1)}
            </Text>

            <View style={styles.offerFooter}>
              <View>
                <Text style={styles.offerPrice}>
                  {formatCurrency(offer.price)}
                </Text>
                <Text style={styles.offerStock}>
                  {offer.stockCount} cartons in stock • MOQ {offer.moq}
                </Text>
              </View>

              <View style={styles.offerActions}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.storeBtn}
                  onPress={() =>
                    router.push({
                      pathname: "/(retailer)/wholesaler/[id]",
                      params: { id: wholesaler.id },
                    })
                  }
                >
                  <Text style={styles.storeBtnText}>Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  style={styles.addBtn}
                  onPress={() => handleAddOffer(offer, wholesaler)}
                >
                  <Text style={styles.addBtnText}>Add to Cart</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function CompareTabScreen() {
  const { productId } = useLocalSearchParams<{ productId?: string }>();
  return <ComparePricesView key={productId ?? "default"} initialProductId={productId} />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  scrollView: {
    flex: 1,
  },
  container: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  productChipsRow: {
    gap: spacing.xs,
  },
  productChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  productChipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  productChipText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  productChipTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeight.bold,
  },
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  summaryTopRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
  },
  summaryThumb: {
    width: 68,
    height: 68,
    borderRadius: 12,
    backgroundColor: colors.surfaceMuted,
    padding: 6,
  },
  summaryImage: {
    width: "100%",
    height: "100%",
  },
  summaryCopy: {
    flex: 1,
    gap: 4,
  },
  supplierPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: colors.primaryLight,
  },
  supplierPillText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    letterSpacing: 0.4,
  },
  summaryTitle: {
    fontSize: 17,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  summarySubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  statsStrip: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  statBox: {
    flex: 1,
    gap: 2,
  },
  statBoxRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
    letterSpacing: 0.4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  statHighlight: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  sortRow: {
    flexDirection: "row",
    gap: spacing.xs,
    flexWrap: "wrap",
  },
  sortPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  sortPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sortText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  sortTextActive: {
    color: colors.white,
  },
  offerCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  offerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  wholesalerNameWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flex: 1,
  },
  wholesalerName: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  offerBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  bestBadge: {
    backgroundColor: "#dcfce7",
  },
  nearBadge: {
    backgroundColor: colors.primaryLight,
  },
  offerBadgeText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
  },
  bestBadgeText: {
    color: "#15803d",
  },
  nearBadgeText: {
    color: colors.primary,
  },
  wholesalerMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  offerFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  offerPrice: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  offerStock: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  offerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  storeBtn: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  storeBtnText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  addBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
});
