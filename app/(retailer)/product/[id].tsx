import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { productImages } from "../../../src/mocks/productImages";
import {
  demoReviews,
  ratingBreakdown,
} from "../../../src/mocks/productReviews";
import { useAppDispatch, useAppSelector } from "../../../src/store/hooks";
import { addToCart } from "../../../src/store/slices/cartSlice";

import {
  selectPackSizes,
  selectProducts,
  selectStoreProducts,
  selectWholesalers,
} from "../../../src/store/slices/catalogueSlice";
import {
  selectIsProductSaved,
  toggleSavedProduct,
} from "../../../src/store/slices/savedSlice";
import { colors } from "../../../src/theme/colors";
import { formatCurrency } from "../../../src/utils/format";

export default function ProductDetailsScreen() {
  const { id, source, listingId, wholesalerId } = useLocalSearchParams<{
    id: string;
    source?: string;
    listingId?: string;
    wholesalerId?: string;
  }>();

  const dispatch = useAppDispatch();

  const products = useAppSelector(selectProducts);
  const packSizes = useAppSelector(selectPackSizes);
  const wholesalers = useAppSelector(selectWholesalers);
  const storeProducts = useAppSelector(selectStoreProducts);

  // Find the product based on the ID from the URL
  const product = products.find((item) => item.id === id);

  // Check if the product is saved in the user's saved items
  const isSaved = useAppSelector((state) =>
    product ? selectIsProductSaved(state, product.id) : false,
  );

  const listings = useMemo(() => {
    if (!product) return [];

    return storeProducts
      .filter((listing) => listing.productId === product.id)
      .flatMap((listing) => {
        const pack = packSizes.find((item) => item.id === listing.packSizeId);

        const wholesaler = wholesalers.find(
          (item) => item.id === listing.wholesalerId,
        );

        if (!pack || !wholesaler) return [];

        return [
          {
            listingId: listing.id,
            wholesalerId: listing.wholesalerId,
            wholesalerName: wholesaler.name,
            location: wholesaler.location,
            distance: wholesaler.distanceKm,
            verified: wholesaler.verified,
            sellerRating: wholesaler.rating,
            packLabel: pack.label,
            price: listing.price,
            pricePerUnit: listing.pricePerUnit,
            moq: listing.moq,
            stock: listing.stock,
            updatedAt: listing.updatedAt,
          },
        ];
      })
      .sort((a, b) => {
        // Keep the lowest unit price first.
        return a.pricePerUnit - b.pricePerUnit;
      });
  }, [product, storeProducts, packSizes, wholesalers]);

  const productImage = product
    ? product.name.toLowerCase() === "beans"
      ? productImages.beans
      : product.name.toLowerCase() === "vegetable oil"
        ? productImages.oil
        : product.name.toLowerCase() === "semovita"
          ? productImages.semovita
          : product.name.toLowerCase() === "garri"
            ? productImages.garri
            : product.name.toLowerCase() === "spaghetti"
              ? productImages.spaghetti
              : undefined
    : undefined;

  //Add product to saved items or remove from saved items
  const handleToggleSaved = () => {
    if (!product) return;

    dispatch(toggleSavedProduct(product.id));

    Alert.alert(
      isSaved ? "Removed from Saved" : "Saved Successfully",
      isSaved
        ? `${product.name} has been removed from your saved products.`
        : `${product.name} has been added to your saved products.`,
    );
  };

  // Handle adding the product to the cart
  const handleAddToCart = (listing: (typeof listings)[number]) => {
    if (listing.stock === "Out of Stock") {
      if (Platform.OS === "web") {
        window.alert("Unavailable: This product is currently out of stock.");
      } else {
        Alert.alert("Unavailable", "This product is currently out of stock.");
      }
      return;
    }

    dispatch(
      addToCart({
        id: listing.listingId,
        wholesalerId: listing.wholesalerId,
        storeProductId: listing.listingId,
        productName: product?.name ?? "",
        packLabel: listing.packLabel,
        quantity: listing.moq,
        unitPrice: listing.price,
      }),
    );

    const message = `${product?.name} from ${listing.wholesalerName} has been added to your cart.`;

    if (Platform.OS === "web") {
      window.alert(`Added to Cart: ${message}`);
    } else {
      Alert.alert("Added to Cart", message);
    }
  };

  if (!product) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Product not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backLink}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>

          <Text style={styles.headerTitle}>
            {source === "cart" ? "Back to Cart" : "Product Details"}
          </Text>
        </View>

        {/* PRODUCT DETAILS */}
        <View style={styles.productSection}>
          <View style={styles.productImageContainer}>
            {productImage ? (
              <Image
                source={productImage}
                style={styles.productImage}
                resizeMode="contain"
              />
            ) : (
              <Text style={styles.productEmoji}>🛒</Text>
            )}
          </View>

          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.brandText}>{product.brand}</Text>
          <Text style={styles.categoryText}>{product.category}</Text>
        </View>

        {/* SAVE BUTTON */}
        <Pressable style={styles.saveButton} onPress={handleToggleSaved}>
          <Text style={styles.saveButtonText}>
            {isSaved ? "♥ Remove from Saved" : "♡ Save Product"}
          </Text>
        </Pressable>

        {/* SELLER COMPARISON */}
        <View style={styles.section}>
          <View style={styles.comparisonHeader}>
            <Text style={styles.sectionTitle}>Compare Wholesalers</Text>
            <Text style={styles.resultCount}>{listings.length} sellers</Text>
          </View>

          {listings.length === 0 ? (
            <Text style={styles.emptyMessage}>
              No wholesalers currently have this product listed.
            </Text>
          ) : (
            listings.map((listing, index) => (
              <View
                key={listing.listingId}
                style={[
                  styles.sellerCard,
                  listing.listingId === listingId &&
                    listing.wholesalerId === wholesalerId &&
                    styles.selectedSellerCard,
                ]}
              >
                {listing.listingId === listingId &&
                  listing.wholesalerId === wholesalerId && (
                    <View style={styles.selectedCartBadge}>
                      <Text style={styles.selectedCartText}>
                        ✓ Selected in your cart
                      </Text>
                    </View>
                  )}

                {index === 0 && (
                  <View style={styles.bestPriceBadge}>
                    <Text style={styles.bestPriceText}>Lowest unit price</Text>
                  </View>
                )}

                <View style={styles.sellerNameRow}>
                  <Text style={styles.wholesalerName}>
                    {listing.wholesalerName}
                  </Text>

                  {listing.verified && (
                    <Text style={styles.verifiedBadge}>✓ Verified</Text>
                  )}
                </View>

                <Text style={styles.locationText}>
                  📍 {listing.location} · {listing.distance} km away
                </Text>

                <Text style={styles.packText}>
                  Pack size: {listing.packLabel}
                </Text>

                <Text style={styles.price}>
                  {formatCurrency(listing.price)}
                </Text>

                <Text style={styles.unitPrice}>
                  {formatCurrency(listing.pricePerUnit)} per kg/litre
                </Text>

                {/* WHOLESALER PERFORMANCE */}
                <View style={styles.performanceBox}>
                  <Text style={styles.performanceTitle}>
                    Wholesaler Performance
                  </Text>

                  <View style={styles.performanceRow}>
                    <Text style={styles.performanceLabel}>Seller Rating</Text>
                    <Text style={styles.performanceValue}>
                      ⭐ {listing.sellerRating.toFixed(1)}/5
                    </Text>
                  </View>

                  <View style={styles.performanceRow}>
                    <Text style={styles.performanceLabel}>Response Rate</Text>
                    <Text style={styles.performanceValue}>95%</Text>
                  </View>

                  <View style={styles.performanceRow}>
                    <Text style={styles.performanceLabel}>
                      Order Fulfilment
                    </Text>
                    <Text style={styles.performanceValue}>96%</Text>
                  </View>

                  <Text style={styles.demoLabel}>
                    Illustrative performance data
                  </Text>
                </View>

                <View style={styles.sellerFooter}>
                  <View>
                    <Text
                      style={[
                        styles.stockText,
                        listing.stock === "Out of Stock" && styles.outOfStock,
                        listing.stock === "Low Stock" && styles.lowStock,
                      ]}
                    >
                      {listing.stock}
                    </Text>

                    <Text style={styles.moqText}>
                      Minimum order: {listing.moq}
                    </Text>
                  </View>

                  <Pressable
                    style={[
                      styles.cartButton,
                      listing.stock === "Out of Stock" && styles.disabledButton,
                    ]}
                    onPress={() => handleAddToCart(listing)}
                  >
                    <Text style={styles.cartButtonText}>
                      {listing.stock === "Out of Stock"
                        ? "Unavailable"
                        : "Add to Cart"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </View>

        {/* PRODUCT RATINGS - SHOW ONLY WHEN THERE IS ONE WHOLESALER */}
        {listings.length === 1 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Product Ratings & Reviews</Text>

            <View style={styles.ratingSummary}>
              <Text style={styles.ratingNumber}>4.7</Text>

              <View>
                <Text style={styles.ratingStars}>★★★★★</Text>
                <Text style={styles.ratingCaption}>Based on 124 reviews</Text>
              </View>
            </View>

            {/* IMPORTED RATING BREAKDOWN */}
            {ratingBreakdown.map((item) => (
              <View key={item.stars} style={styles.ratingRow}>
                <Text style={styles.ratingStarLabel}>{item.stars} ★</Text>

                <View style={styles.ratingTrack}>
                  <View
                    style={[
                      styles.ratingFill,
                      { width: `${item.percentage}%` },
                    ]}
                  />
                </View>

                <Text style={styles.ratingPercentage}>{item.percentage}%</Text>
              </View>
            ))}

            <Text style={styles.demoLabel}>
              Sample reviews for demonstration purposes
            </Text>

            {/* IMPORTED CUSTOMER REVIEWS */}
            {demoReviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Text style={styles.reviewerName}>{review.name}</Text>
                  <Text style={styles.reviewDate}>{review.date}</Text>
                </View>

                <Text style={styles.reviewStars}>
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </Text>

                <Text style={styles.reviewComment}>{review.comment}</Text>
              </View>
            ))}
          </View>
        )}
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
    paddingBottom: 40,
    gap: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
  },

  backText: {
    fontSize: 36,
    color: colors.primary,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },

  productSection: {
    alignItems: "center",
    paddingVertical: 20,
    gap: 8,
  },

  productImageContainer: {
    width: 140,
    height: 140,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  productImage: {
    width: "85%",
    height: "85%",
  },

  productEmoji: {
    fontSize: 55,
  },

  productName: {
    fontSize: 23,
    fontWeight: "700",
    color: colors.text,
  },

  brandText: {
    fontSize: 15,
    color: colors.textSecondary,
  },

  categoryText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: "600",
  },

  saveButton: {
    marginTop: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
  },

  saveButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
  },

  section: {
    gap: 12,
  },

  comparisonHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
  },

  resultCount: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  sellerCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    backgroundColor: colors.white,
    gap: 10,
  },

  selectedSellerCard: {
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },

  selectedCartBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },

  selectedCartText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.white,
  },

  bestPriceBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },

  bestPriceText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },

  sellerNameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },

  wholesalerName: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
  },

  verifiedBadge: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.success,
  },

  locationText: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  packText: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  price: {
    fontSize: 23,
    fontWeight: "700",
    color: colors.primary,
  },

  unitPrice: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  performanceBox: {
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
    padding: 12,
    gap: 9,
    marginTop: 5,
  },

  performanceTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 2,
  },

  performanceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  performanceLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  performanceValue: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.text,
  },

  demoLabel: {
    fontSize: 10,
    color: colors.textLight,
    fontStyle: "italic",
    marginTop: 3,
  },

  sellerFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },

  stockText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.success,
  },

  lowStock: {
    color: colors.warning,
  },

  outOfStock: {
    color: colors.error,
  },

  moqText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
  },

  cartButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 8,
  },

  disabledButton: {
    backgroundColor: colors.disabled,
  },

  cartButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: "700",
  },

  ratingSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
  },

  ratingNumber: {
    fontSize: 42,
    fontWeight: "800",
    color: colors.text,
  },

  ratingStars: {
    fontSize: 19,
    color: colors.accent,
  },

  ratingCaption: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  ratingStarLabel: {
    width: 35,
    fontSize: 12,
    color: colors.textSecondary,
  },

  ratingTrack: {
    flex: 1,
    height: 8,
    borderRadius: 5,
    backgroundColor: colors.border,
    overflow: "hidden",
  },

  ratingFill: {
    height: "100%",
    backgroundColor: colors.accent,
    borderRadius: 5,
  },

  ratingPercentage: {
    width: 35,
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: "right",
  },

  reviewCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 14,
    gap: 7,
  },

  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  reviewerName: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },

  reviewDate: {
    fontSize: 11,
    color: colors.textLight,
  },

  reviewStars: {
    color: colors.accent,
    fontSize: 15,
  },

  reviewComment: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 15,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },

  backLink: {
    color: colors.primary,
    fontWeight: "600",
  },

  emptyMessage: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    padding: 20,
  },
});
