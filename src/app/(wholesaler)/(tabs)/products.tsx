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

import { AppButton } from "@/components/ui/AppButton";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { formatCurrency } from "@/utils/format";

type ProductFilter = "All" | "Published" | "Drafts" | "Out of Stock";

const FILTERS: ProductFilter[] = ["All", "Published", "Drafts", "Out of Stock"];

/**
 * Wholesaler products listing tab with search, draft/stock filters, and quick price updates.
 */
export default function WholesalerProductsTabScreen() {
  const { products, loadDemoData } = useWholesaler();
  const [query, setQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<ProductFilter>("All");

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return products.filter((item) => {
      const matchesQuery =
        !normalized ||
        item.name.toLowerCase().includes(normalized) ||
        item.category.toLowerCase().includes(normalized) ||
        item.brand.toLowerCase().includes(normalized);

      if (!matchesQuery) return false;

      if (selectedFilter === "Published") return !item.isDraft;
      if (selectedFilter === "Drafts") return Boolean(item.isDraft);
      if (selectedFilter === "Out of Stock") return item.stock <= 0;
      return true;
    });
  }, [products, query, selectedFilter]);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.title}>Products</Text>
          <Text style={styles.subtitle}>
            {products.length} item(s) in your wholesale store
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.stockShortcut}
          onPress={() => router.push("/(wholesaler)/prices-stock")}
        >
          <Ionicons name="create-outline" size={16} color={colors.primary} />
          <Text style={styles.stockShortcutText}>Prices & Stock</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Search Input */}
        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={20}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products, brands, or categories..."
            placeholderTextColor={colors.textLight}
            value={query}
            onChangeText={setQuery}
          />
        </View>

        {/* Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((filter) => {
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
                  {filter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <AppButton
          title="+ Add New Product"
          variant="accent"
          onPress={() => router.push("/(wholesaler)/add-product")}
        />

        {filteredProducts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              {products.length === 0
                ? "No products yet"
                : "No matching products"}
            </Text>
            <Text style={styles.emptySubtitle}>
              {products.length === 0
                ? "Add a product above to list it for retailers."
                : "Try another search term or add a new product to your store."}
            </Text>
            {products.length === 0 ? (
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
          <View style={styles.list}>
            {filteredProducts.map((item) => {
              const isOut = item.stock <= 0;
              return (
                <View key={item.id} style={styles.productCard}>
                  <View style={styles.productHeader}>
                    <View style={styles.productTitleGroup}>
                      <Text style={styles.productName}>{item.name}</Text>
                      <Text style={styles.productMeta}>
                        {item.packLabel} • MOQ {item.moq}
                      </Text>
                    </View>

                    {item.isDraft ? (
                      <View style={styles.draftBadge}>
                        <Text style={styles.draftBadgeText}>Draft</Text>
                      </View>
                    ) : isOut ? (
                      <View style={styles.outBadge}>
                        <Text style={styles.outBadgeText}>Out of stock</Text>
                      </View>
                    ) : (
                      <View style={styles.inStockBadge}>
                        <Text style={styles.inStockBadgeText}>
                          {item.stock} in stock
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.productFooter}>
                    <View>
                      <Text style={styles.priceText}>
                        {formatCurrency(item.price)}
                      </Text>
                      <Text style={styles.updatedText}>{item.updatedLabel}</Text>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={styles.editPriceButton}
                      onPress={() => router.push("/(wholesaler)/prices-stock")}
                    >
                      <Text style={styles.editPriceText}>Update Price</Text>
                    </TouchableOpacity>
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
  headerCopy: {
    gap: 2,
  },
  title: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  stockShortcut: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.categorySurface,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: 8,
  },
  stockShortcutText: {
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
  list: {
    gap: spacing.sm,
  },
  productCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
  },
  productHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  productTitleGroup: {
    flex: 1,
    gap: 2,
  },
  productName: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  productMeta: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  inStockBadge: {
    backgroundColor: "#e6f6ee",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  inStockBadgeText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: "#004f35",
  },
  outBadge: {
    backgroundColor: colors.warningLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  outBadgeText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.warning,
  },
  draftBadge: {
    backgroundColor: colors.categorySurface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  draftBadgeText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  productFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceText: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  updatedText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  editPriceButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    backgroundColor: colors.white,
  },
  editPriceText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  tinyDemoPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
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
