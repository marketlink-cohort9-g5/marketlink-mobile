import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import {
  useRetailer,
  type RetailerCategory,
  type RetailerProduct,
} from "@/context/RetailerContext";
import { addToCart } from "@/store/slices/cartSlice";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/formatCurrency";

const CATEGORIES: RetailerCategory[] = [
  "All Items",
  "Indomie Noodles",
  "Dairy",
  "Cooking Oil",
  "Grains & Rice",
  "Food Staples",
];

/**
 * Retailer Discover / Search Products tab matching Figma Search products page.
 */
export default function RetailerDiscoverScreen() {
  const dispatch = useDispatch();
  const { products, offers, wholesalers } = useRetailer();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<RetailerCategory>("All Items");

  const enrichedProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return products
      .filter((product) => {
        if (
          selectedCategory !== "All Items" &&
          product.category !== selectedCategory
        ) {
          return false;
        }
        if (!normalized) return true;
        return (
          product.name.toLowerCase().includes(normalized) ||
          product.sku.toLowerCase().includes(normalized) ||
          product.category.toLowerCase().includes(normalized)
        );
      })
      .map((product) => {
        const productOffers = offers
          .filter((offer) => offer.productId === product.id)
          .sort((a, b) => a.price - b.price);
        const bestOffer = productOffers[0];
        const bestWholesaler = wholesalers.find(
          (w) => w.id === bestOffer?.wholesalerId,
        );
        const totalStock = productOffers.reduce(
          (sum, offer) => sum + offer.stockCount,
          0,
        );
        return {
          product,
          bestOffer,
          bestWholesaler,
          offerCount: productOffers.length,
          totalStock,
        };
      })
      .filter((entry) => Boolean(entry.bestOffer && entry.bestWholesaler));
  }, [offers, products, query, selectedCategory, wholesalers]);

  const handleQuickAdd = (entry: (typeof enrichedProducts)[number]) => {
    if (!entry.bestOffer || !entry.bestWholesaler) return;

    dispatch(
      addToCart({
        id: entry.bestOffer.id,
        wholesalerId: entry.bestWholesaler.id,
        storeProductId: entry.bestOffer.id,
        productName: entry.product.name,
        packLabel: entry.bestOffer.packLabel,
        quantity: entry.bestOffer.moq,
        unitPrice: entry.bestOffer.price,
      }),
    );

    AppAlert.alert(
      "Added to Cart",
      `${entry.bestOffer.moq} × ${entry.product.name} from ${entry.bestWholesaler.name} added to your Restock Cart.`,
    );
  };

  const openCompare = (product: RetailerProduct) => {
    router.push({
      pathname: "/(retailer)/(tabs)/categories",
      params: { productId: product.id },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <RetailerHeader />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Search Input */}
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search wholesale SKUs, brands or categories..."
            placeholderTextColor={colors.textLight}
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setQuery("")}
              hitSlop={8}
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.textLight}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Hero Wholesale Restock Banner */}
        <View style={styles.heroCard}>
          <View style={styles.heroCopy}>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>WHOLESALE MARKETPLACE</Text>
            </View>
            <Text style={styles.heroTitle}>{"Wholesale\nRestock"}</Text>
            <Text style={styles.heroSubtitle}>
              Compare verified stalls & save on every carton.
            </Text>
          </View>
          <View style={styles.heroImageWrap}>
            <Image
              source={require("../../../../assets/images/marketlink/indomie.png")}
              style={styles.heroImage}
              resizeMode="cover"
            />
          </View>
        </View>

        {/* Category Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <TouchableOpacity
                key={category}
                activeOpacity={0.8}
                style={[styles.categoryPill, active && styles.categoryPillActive]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    active && styles.categoryTextActive,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Section Title */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Available Cartons</Text>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => router.push("/(retailer)/(tabs)/categories")}
          >
            <Text style={styles.seeAllText}>
              {enrichedProducts.length} items • Compare ›
            </Text>
          </TouchableOpacity>
        </View>

        {/* Product List */}
        {enrichedProducts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons
              name="search-outline"
              size={28}
              color={colors.textLight}
            />
            <Text style={styles.emptyTitle}>No matching products</Text>
            <Text style={styles.emptySubtitle}>
              Try another keyword or clear the category filter.
            </Text>
          </View>
        ) : (
          enrichedProducts.map((entry) => {
            const { product, bestOffer, bestWholesaler, offerCount, totalStock } =
              entry;
            if (!bestOffer || !bestWholesaler) return null;

            return (
              <View key={product.id} style={styles.productCard}>
                <View style={styles.cardRow}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={styles.thumbBox}
                    onPress={() => openCompare(product)}
                  >
                    <Image
                      source={product.image}
                      style={styles.thumbImage}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>

                  <View style={styles.cardBody}>
                    <View style={styles.badgeRow}>
                      <View style={styles.verifiedTag}>
                        <Text style={styles.verifiedTagText}>
                          {offerCount} WHOLESALER{offerCount > 1 ? "S" : ""}
                        </Text>
                      </View>
                      <Text style={styles.stockText}>{totalStock} in stock</Text>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => openCompare(product)}
                    >
                      <Text style={styles.productTitle}>{product.name}</Text>
                    </TouchableOpacity>

                    <Text style={styles.productMeta} numberOfLines={1}>
                      {product.packLabel} • {bestWholesaler.name}
                    </Text>

                    <View style={styles.priceActionRow}>
                      <View>
                        <Text style={styles.priceText}>
                          {formatCurrency(bestOffer.price)}
                        </Text>
                        <Text style={styles.moqText}>
                          MOQ {bestOffer.moq} • Best price
                        </Text>
                      </View>

                      <View style={styles.btnCluster}>
                        <TouchableOpacity
                          activeOpacity={0.8}
                          style={styles.compareBtn}
                          onPress={() => openCompare(product)}
                        >
                          <Text style={styles.compareBtnText}>Compare</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.85}
                          style={styles.addBtn}
                          onPress={() => handleQuickAdd(entry)}
                        >
                          <Text style={styles.addBtnText}>Add to Cart</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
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
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  heroCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.md,
  },
  heroCopy: {
    flex: 1,
    gap: 6,
  },
  heroPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  heroPillText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
    letterSpacing: 0.6,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
    lineHeight: 26,
  },
  heroSubtitle: {
    fontSize: 12,
    color: "#dbeafe",
    lineHeight: 17,
  },
  heroImageWrap: {
    width: 84,
    height: 84,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: colors.white,
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  categoryRow: {
    gap: spacing.xs,
    paddingVertical: 2,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  categoryPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  categoryTextActive: {
    color: colors.white,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  productCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  cardRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
  },
  thumbBox: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: colors.surfaceMuted,
    padding: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  thumbImage: {
    width: "100%",
    height: "100%",
  },
  cardBody: {
    flex: 1,
    gap: 5,
  },
  badgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  verifiedTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: colors.primaryLight,
  },
  verifiedTagText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  stockText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.medium,
    color: "#15803d",
  },
  productTitle: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  productMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  priceActionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  priceText: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  moqText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  btnCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  compareBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  compareBtnText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  addBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  emptyCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    alignItems: "center",
    gap: spacing.xs,
  },
  emptyTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  emptySubtitle: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
