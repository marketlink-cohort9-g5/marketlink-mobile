import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useAppSelector } from "../../../src/store/hooks";

import {
  selectPackSizes,
  selectProducts,
  selectStoreProducts,
  selectWholesalers,
} from "../../../src/store/slices/catalogueSlice";

import { productImages } from "../../../src/mocks/productImages";
import { colors } from "../../../src/theme/colors";
import { formatCurrency } from "../../../src/utils/format";

type SortOption = "Lowest Price" | "Nearest" | "In Stock";

export default function CategoriesScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Products");
  const [selectedFilter, setSelectedFilter] =
    useState<SortOption>("Lowest Price");

  const products = useAppSelector(selectProducts);
  const packSizes = useAppSelector(selectPackSizes);
  const wholesalers = useAppSelector(selectWholesalers);
  const storeProducts = useAppSelector(selectStoreProducts);

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(products.map((product) => product.category)),
    );

    return ["All Products", ...uniqueCategories];
  }, [products]);

  const productResults = useMemo(() => {
    const results = products
      .filter((product) => {
        const matchesSearch =
          product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.category.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory =
          selectedCategory === "All Products" ||
          product.category === selectedCategory;

        const matchesStock =
          selectedFilter !== "In Stock" ||
          storeProducts.some(
            (listing) =>
              listing.productId === product.id && listing.stock === "In Stock",
          );

        return matchesSearch && matchesCategory && matchesStock;
      })
      .map((product) => {
        const listings = storeProducts
          .filter((listing) => listing.productId === product.id)
          .map((listing) => {
            const pack = packSizes.find(
              (item) => item.id === listing.packSizeId,
            );

            const wholesaler = wholesalers.find(
              (item) => item.id === listing.wholesalerId,
            );

            if (!pack || !wholesaler) return null;

            return {
              id: listing.id,
              wholesalerId: listing.wholesalerId,
              price: listing.price,
              pricePerUnit: listing.pricePerUnit,
              pack: pack.label,
              wholesaler: wholesaler.name,
              distance: wholesaler.distanceKm,
              stock: listing.stock,
              updated: listing.updatedAt,
            };
          })
          .filter((item) => item !== null);

        if (listings.length === 0) return null;

        const availableListings =
          selectedFilter === "In Stock"
            ? listings.filter((item) => item.stock === "In Stock")
            : listings;

        if (availableListings.length === 0) return null;

        const bestListing = [...availableListings].sort((a, b) => {
          if (selectedFilter === "Nearest") {
            return a.distance - b.distance;
          }

          return a.pricePerUnit - b.pricePerUnit;
        })[0];

        return {
          id: product.id,
          productName: product.name,
          brand: product.brand,
          category: product.category,
          image:
            product.name.toLowerCase() === "beans"
              ? productImages.beans
              : product.name.toLowerCase() === "vegetable oil"
                ? productImages.oil
                : product.name.toLowerCase() === "semovita"
                  ? productImages.semovita
                  : product.name.toLowerCase() === "garri"
                    ? productImages.garri
                    : product.name.toLowerCase() === "spaghetti"
                      ? productImages.spaghetti
                      : undefined,
          wholesalerCount: listings.length,
          listingId: bestListing.id,
          wholesalerId: bestListing.wholesalerId,
          price: bestListing.price,
          pricePerUnit: bestListing.pricePerUnit,
          pack: bestListing.pack,
          wholesaler: bestListing.wholesaler,
          distance: bestListing.distance,
          stock: bestListing.stock,
          updated: bestListing.updated,
        };
      })
      .filter((item) => item !== null);

    if (selectedFilter === "Lowest Price") {
      return results.sort((a, b) => a.pricePerUnit - b.pricePerUnit);
    }

    if (selectedFilter === "Nearest") {
      return results.sort((a, b) => a.distance - b.distance);
    }

    return results.sort((a, b) => a.pricePerUnit - b.pricePerUnit);
  }, [
    products,
    packSizes,
    wholesalers,
    storeProducts,
    searchQuery,
    selectedCategory,
    selectedFilter,
  ]);

  const filters: SortOption[] = ["Lowest Price", "Nearest", "In Stock"];

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View>
          <Text style={styles.heading}>Explore Products</Text>
          <Text style={styles.subtitle}>
            Find the best wholesale prices at Jakande Market.
          </Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Search products, brands or categories..."
            placeholderTextColor={colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />

          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")}>
              <Text style={styles.clearSearch}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {categories.map((category) => {
              const selected = selectedCategory === category;

              return (
                <Pressable
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  style={[
                    styles.categoryButton,
                    selected && styles.selectedCategory,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selected && styles.selectedCategoryText,
                    ]}
                  >
                    {category}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* All Products */}
        <View style={styles.productsHeader}>
          <View>
            <Text style={styles.sectionTitle}>{selectedCategory}</Text>

            <Text style={styles.resultsText}>
              {productResults.length} products available
            </Text>
          </View>

          <Pressable
            onPress={() => {
              setSelectedCategory("All Products");
              setSearchQuery("");
            }}
          >
            <Text style={styles.viewAll}>View all</Text>
          </Pressable>
        </View>

        {/* Sort Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        >
          {filters.map((filter) => {
            const selected = selectedFilter === filter;

            return (
              <Pressable
                key={filter}
                onPress={() => setSelectedFilter(filter)}
                style={[styles.filterButton, selected && styles.selectedFilter]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected && styles.selectedFilterText,
                  ]}
                >
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Product Cards */}
        {productResults.length > 0 ? (
          <View style={styles.productGrid}>
            {productResults.map((item) => (
              <Pressable
                key={item.id}
                style={styles.productCard}
                onPress={() =>
                  router.push({
                    pathname: "/(retailer)/product/[id]",
                    params: { id: item.id },
                  })
                }
              >
                <View style={styles.productImageContainer}>
                  {item.image ? (
                    <Image
                      source={item.image}
                      style={styles.productImage}
                      resizeMode="contain"
                    />
                  ) : (
                    <Text style={styles.fallbackIcon}>🛒</Text>
                  )}
                </View>

                <Text style={styles.productName} numberOfLines={2}>
                  {item.productName}
                </Text>

                <Text style={styles.brand}>{item.brand}</Text>

                <Text style={styles.productPrice}>
                  {formatCurrency(item.price)}
                </Text>

                <Text style={styles.packText}>{item.pack}</Text>

                <View
                  style={[
                    styles.stockBadge,
                    item.stock === "In Stock"
                      ? styles.inStock
                      : styles.lowStock,
                  ]}
                >
                  <Text
                    style={[
                      styles.stockText,
                      item.stock === "In Stock"
                        ? styles.inStockText
                        : styles.lowStockText,
                    ]}
                  >
                    {item.stock}
                  </Text>
                </View>

                <Text style={styles.wholesalerText} numberOfLines={1}>
                  {item.wholesalerCount} wholesaler
                  {item.wholesalerCount === 1 ? "" : "s"}
                </Text>

                <Text style={styles.viewDetails}>View Details →</Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔎</Text>
            <Text style={styles.emptyTitle}>No products found</Text>
            <Text style={styles.emptyText}>
              Try another search or select a different category.
            </Text>

            <Pressable
              style={styles.resetButton}
              onPress={() => {
                setSearchQuery("");
                setSelectedCategory("All Products");
                setSelectedFilter("Lowest Price");
              }}
            >
              <Text style={styles.resetButtonText}>Clear Filters</Text>
            </Pressable>
          </View>
        )}

        {/* Request Product */}
        <Pressable
          style={styles.requestCard}
          onPress={() => router.push("/(wholesaler)/request-product" as any)}
        >
          <Text style={styles.requestEmoji}>🔎</Text>

          <View style={styles.requestInfo}>
            <Text style={styles.requestTitle}>Can't find a product?</Text>
            <Text style={styles.requestSubtitle}>
              Tell us what you're looking for.
            </Text>
          </View>

          <Text style={styles.requestArrow}>›</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 20,
    paddingTop: 28,
    paddingBottom: 35,
    gap: 22,
  },

  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: colors.text,
  },

  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 5,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
  },

  searchIcon: {
    fontSize: 25,
    color: colors.textSecondary,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },

  clearSearch: {
    fontSize: 18,
    color: colors.textSecondary,
    padding: 5,
  },

  section: {
    gap: 13,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },

  categoryList: {
    gap: 10,
  },

  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },

  selectedCategory: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  categoryText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },

  selectedCategoryText: {
    color: colors.white,
  },

  productsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  resultsText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },

  viewAll: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
  },

  filterList: {
    gap: 9,
  },

  filterButton: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },

  selectedFilter: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },

  filterText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },

  selectedFilterText: {
    color: colors.primary,
  },

  productGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
  },

  productCard: {
    width: "48%",
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 11,
  },

  productImageContainer: {
    height: 125,
    backgroundColor: colors.primaryLight,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  productImage: {
    width: "85%",
    height: "85%",
  },

  fallbackIcon: {
    fontSize: 40,
  },

  productName: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    minHeight: 36,
  },

  brand: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 3,
  },

  productPrice: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.primary,
    marginTop: 9,
  },

  packText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 3,
  },

  stockBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
    marginTop: 9,
  },

  inStock: {
    backgroundColor: "#E8F5E9",
  },

  lowStock: {
    backgroundColor: "#FFF3E0",
  },

  stockText: {
    fontSize: 10,
    fontWeight: "700",
  },

  inStockText: {
    color: "#237A3B",
  },

  lowStockText: {
    color: "#B7791F",
  },

  wholesalerText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 8,
  },

  viewDetails: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.primary,
    marginTop: 10,
  },

  emptyContainer: {
    alignItems: "center",
    paddingVertical: 45,
    gap: 10,
  },

  emptyIcon: {
    fontSize: 38,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
  },

  emptyText: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
  },

  resetButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 8,
    marginTop: 8,
  },

  resetButtonText: {
    color: colors.white,
    fontWeight: "700",
  },

  requestCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 15,
    gap: 12,
  },

  requestEmoji: {
    fontSize: 26,
  },

  requestInfo: {
    flex: 1,
    gap: 4,
  },

  requestTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },

  requestSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  requestArrow: {
    fontSize: 25,
    color: colors.primary,
  },
});
