import { router } from "expo-router";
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
import { useDispatch, useSelector } from "react-redux";

import { productImages } from "../../../src/mocks/productImages";
import type { RootState } from "../../../src/store";
import {
  removeFromCart,
  updateCartQuantity,
} from "../../../src/store/slices/cartSlice";
import { colors } from "../../../src/theme/colors";
import { formatCurrency } from "../../../src/utils/formatCurrency";

export default function CartScreen() {
  const dispatch = useDispatch();

  const cartItems = useSelector((state: RootState) => state.cart.items);
  const storeProducts = useSelector(
    (state: RootState) => state.catalogue.storeProducts,
  );

  const total = useMemo(
    () =>
      cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartItems],
  );

  const getStockStatus = (storeProductId: string) =>
    storeProducts.find((item) => item.id === storeProductId)?.stock ??
    "Unknown";

  const getImage = (productName: string) => {
    const name = productName.toLowerCase();

    if (name.includes("bean")) return productImages.beans;
    if (name.includes("oil")) return productImages.oil;
    if (name.includes("garri")) return productImages.garri;
    if (name.includes("semovita")) return productImages.semovita;
    if (name.includes("spaghetti")) return productImages.spaghetti;

    return null;
  };

  const handleProductPress = (storeProductId: string, wholesalerId: string) => {
    const listing = storeProducts.find((item) => item.id === storeProductId);

    if (!listing) {
      Alert.alert(
        "Product unavailable",
        "We couldn't find the product details. Please try again.",
      );
      return;
    }

    router.push({
      pathname: "/(retailer)/product/[id]",
      params: {
        id: listing.productId,
        source: "cart",
        listingId: storeProductId,
        wholesalerId,
      },
    });
  };

  const handleRemove = (id: string, productName: string) => {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(`Remove ${productName} from your cart?`);

      if (confirmed) {
        dispatch(removeFromCart(id));
      }

      return;
    }

    Alert.alert("Remove item", `Remove ${productName} from your cart?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => dispatch(removeFromCart(id)),
      },
    ]);
  };

  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyText}>
          Browse products and add items to your cart.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Cart</Text>
      <Text style={styles.itemCount}>
        {cartItems.length} {cartItems.length === 1 ? "item" : "items"}
      </Text>

      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {cartItems.map((item) => {
          const stock = getStockStatus(item.storeProductId);
          const image = getImage(item.productName);

          return (
            <View key={item.id} style={styles.card}>
              {/* CLICKABLE PRODUCT DETAILS */}
              <Pressable
                style={styles.productRow}
                onPress={() =>
                  handleProductPress(item.storeProductId, item.wholesalerId)
                }
                accessibilityRole="button"
                accessibilityLabel={`View details for ${item.productName}`}
              >
                <View style={styles.imageContainer}>
                  {image ? (
                    <Image source={image} style={styles.image} />
                  ) : (
                    <Text style={styles.imageFallback}>🛒</Text>
                  )}
                </View>

                <View style={styles.productInfo}>
                  <Text style={styles.productName}>{item.productName}</Text>
                  <Text style={styles.packLabel}>{item.packLabel}</Text>

                  <Text
                    style={[
                      styles.stock,
                      stock === "In Stock"
                        ? styles.inStock
                        : stock === "Low Stock"
                          ? styles.lowStock
                          : styles.outOfStock,
                    ]}
                  >
                    {stock}
                  </Text>

                  <Text style={styles.price}>
                    {formatCurrency(item.unitPrice)}
                  </Text>

                  <Text style={styles.viewDetails}>View product details →</Text>
                </View>
              </Pressable>

              <View style={styles.actionsRow}>
                <Pressable
                  onPress={() => handleRemove(item.id, item.productName)}
                >
                  <Text style={styles.removeText}>Remove</Text>
                </Pressable>

                <View style={styles.quantityControl}>
                  <Pressable
                    style={styles.quantityButton}
                    onPress={() =>
                      dispatch(
                        updateCartQuantity({
                          id: item.id,
                          quantity: item.quantity - 1,
                        }),
                      )
                    }
                    disabled={item.quantity <= 1}
                  >
                    <Text style={styles.quantityButtonText}>−</Text>
                  </Pressable>

                  <Text style={styles.quantity}>{item.quantity}</Text>

                  <Pressable
                    style={styles.quantityButton}
                    onPress={() =>
                      dispatch(
                        updateCartQuantity({
                          id: item.id,
                          quantity: item.quantity + 1,
                        }),
                      )
                    }
                  >
                    <Text style={styles.quantityButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.subtotalRow}>
                <Text style={styles.subtotalLabel}>Subtotal</Text>
                <Text style={styles.subtotal}>
                  {formatCurrency(item.unitPrice * item.quantity)}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Cart Total</Text>
          <Text style={styles.total}>{formatCurrency(total)}</Text>
        </View>

        <Text style={styles.checkoutNote}>
          Payment will only be requested after your wholesaler confirms your
          order.
        </Text>

        <Pressable
          style={styles.checkoutButton}
          onPress={() => {
            if (Platform.OS === "web") {
              window.alert("Coming Soon.");
            } else {
              Alert.alert("Coming Soon");
            }
          }}
        >
          <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 20,
  },

  heading: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
    paddingHorizontal: 18,
  },

  itemCount: {
    fontSize: 13,
    color: colors.textSecondary,
    paddingHorizontal: 18,
    marginTop: 5,
    marginBottom: 14,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },

  productRow: {
    flexDirection: "row",
    gap: 12,
  },

  imageContainer: {
    width: 82,
    height: 82,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },

  imageFallback: {
    fontSize: 30,
  },

  productInfo: {
    flex: 1,
  },

  productName: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },

  packLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 3,
  },

  stock: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 5,
  },

  inStock: {
    color: colors.primary,
  },

  lowStock: {
    color: colors.warning,
  },

  outOfStock: {
    color: colors.error,
  },

  price: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    marginTop: 5,
  },

  viewDetails: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.primary,
    marginTop: 5,
  },

  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
  },

  removeText: {
    color: colors.error,
    fontSize: 13,
    fontWeight: "600",
  },

  quantityControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },

  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  quantityButtonText: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.primary,
  },

  quantity: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },

  subtotalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 12,
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  subtotalLabel: {
    color: colors.textSecondary,
    fontSize: 13,
  },

  subtotal: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },

  footer: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: 18,
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },

  total: {
    fontSize: 21,
    fontWeight: "800",
    color: colors.primary,
  },

  checkoutNote: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },

  checkoutButton: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginTop: 14,
  },

  checkoutButtonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: "800",
  },

  emptyContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },

  emptyIcon: {
    fontSize: 55,
    marginBottom: 14,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },

  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
  },
});
