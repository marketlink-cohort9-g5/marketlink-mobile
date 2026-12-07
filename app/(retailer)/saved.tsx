import { router } from "expo-router";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAppDispatch, useAppSelector } from "../../src/store/hooks";
import {
  selectSavedProductIds,
  unsaveProduct,
} from "../../src/store/slices/savedSlice";
import {
  selectProducts,
  selectPackSizes,
  selectStoreProducts,
  selectWholesalers,
} from "../../src/store/slices/catalogueSlice";
import { productImages } from "../../src/mocks/productImages";
import { colors } from "../../src/theme/colors";
import { formatCurrency } from "../../src/utils/format";

export default function SavedItemsScreen() {
  const dispatch = useAppDispatch();

  const savedProductIds = useAppSelector(selectSavedProductIds);
  const products = useAppSelector(selectProducts);
  const packSizes = useAppSelector(selectPackSizes);
  const storeProducts = useAppSelector(selectStoreProducts);
  const wholesalers = useAppSelector(selectWholesalers);

  const savedProducts = products
    .filter((product) => savedProductIds.includes(product.id))
    .map((product) => {
      const listings = storeProducts
        .filter((listing) => listing.productId === product.id)
        .map((listing) => {
          const pack = packSizes.find((item) => item.id === listing.packSizeId);

          const wholesaler = wholesalers.find(
            (item) => item.id === listing.wholesalerId,
          );

          if (!pack || !wholesaler) return null;

          return {
            listing,
            pack,
            wholesaler,
          };
        })
        .filter((item) => item !== null);

      const bestListing = listings.sort(
        (a, b) => a!.listing.pricePerUnit - b!.listing.pricePerUnit,
      )[0];

      return {
        ...product,
        bestListing,
      };
    });
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <Text style={styles.heading}>Saved Items</Text>
        <Text style={styles.subtitle}>
          Your favourite wholesale products in one place.
        </Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoNumber}>{savedProducts.length}</Text>
        <Text style={styles.infoText}>Products saved for later</Text>
      </View>

      <Text style={styles.sectionTitle}>Your Saved Products</Text>

      {savedProducts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>♡</Text>
          <Text style={styles.emptyTitle}>No saved products yet</Text>
          <Text style={styles.emptyMessage}>
            Products you save while shopping will appear here.
          </Text>
        </View>
      ) : (
        savedProducts.map((product) => {
          const listing = product.bestListing;

          const productImage =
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
                      : undefined;

          return (
            <View key={product.id} style={styles.productCard}>
              <View style={styles.productTop}>
                <Pressable
                  style={styles.productIcon}
                  onPress={() =>
                    router.push({
                      pathname: "/(retailer)/product/[id]",
                      params: { id: product.id },
                    })
                  }
                >
                  {productImage ? (
                    <Image
                      source={productImage}
                      style={styles.productImage}
                      resizeMode="contain"
                    />
                  ) : (
                    <Text style={styles.productEmoji}>🛒</Text>
                  )}
                </Pressable>

                <Pressable
                  style={styles.productDetails}
                  onPress={() =>
                    router.push({
                      pathname: "/(retailer)/product/[id]",
                      params: { id: product.id },
                    })
                  }
                >
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.supplier}>{product.brand}</Text>
                  <Text style={styles.category}>{product.category}</Text>
                </Pressable>

                <Pressable
                  onPress={() => dispatch(unsaveProduct(product.id))}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${product.name} from saved products`}
                >
                  <Text style={styles.heart}>♥</Text>
                </Pressable>
              </View>

              <View style={styles.divider} />

              {listing ? (
                <View style={styles.productBottom}>
                  <View>
                    <Text style={styles.price}>
                      {formatCurrency(listing.listing.price)}
                    </Text>

                    <Text style={styles.unit}>
                      {listing.pack.label} ·{" "}
                      {formatCurrency(listing.listing.pricePerUnit)} per
                      kg/litre
                    </Text>

                    <Text style={styles.supplier}>
                      {listing.wholesaler.name}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.stockBadge,
                      listing.listing.stock === "Low Stock" && styles.lowStock,
                      listing.listing.stock === "Out of Stock" &&
                        styles.outOfStock,
                    ]}
                  >
                    <Text style={styles.stockText}>
                      {listing.listing.stock}
                    </Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.emptyMessage}>
                  No wholesaler listing currently available.
                </Text>
              )}
            </View>
          );
        })
      )}
    </ScrollView>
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
  heading: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
  },
  infoCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    padding: 20,
    alignItems: "center",
  },
  infoNumber: {
    fontSize: 30,
    fontWeight: "700",
    color: colors.primary,
  },
  infoText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
  },
  productCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  productTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  productIcon: {
    width: 55,
    height: 55,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },
  productEmoji: {
    fontSize: 27,
  },
  productDetails: {
    flex: 1,
    gap: 3,
  },
  productName: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  supplier: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  category: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: "600",
  },
  heart: {
    fontSize: 23,
    color: colors.error,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  productBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.primary,
  },
  unit: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  stockBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  lowStock: {
    backgroundColor: "#FEF3C7",
  },
  stockText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.text,
  },
  emptyState: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 30,
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },

  emptyEmoji: {
    fontSize: 45,
    color: colors.primary,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
  },

  emptyMessage: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },

  productImage: {
    width: "85%",
    height: "85%",
  },

  outOfStock: {
    backgroundColor: "#FEE2E2",
  },
});
