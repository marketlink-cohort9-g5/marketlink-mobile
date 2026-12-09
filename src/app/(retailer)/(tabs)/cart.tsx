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
import { useDispatch, useSelector } from "react-redux";

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import { useRetailer } from "@/context/RetailerContext";
import type { RootState } from "@/store";
import {
  addToCart,
  clearCart,
  removeFromCart,
  updateCartQuantity,
} from "@/store/slices/cartSlice";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import type { CartItem } from "@/types";
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/formatCurrency";

/**
 * Retailer Restock Cart grouped by verified wholesaler matching Figma Retailer's cart.
 */
export default function RestockCartScreen() {
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const { wholesalers, products, offers, setCheckoutDraft } = useRetailer();

  const groupedSuppliers = useMemo(() => {
    const groups = new Map<
      string,
      {
        wholesalerId: string;
        wholesalerName: string;
        verified: boolean;
        items: CartItem[];
        subtotal: number;
      }
    >();

    for (const item of cartItems) {
      const wholesaler = wholesalers.find((w) => w.id === item.wholesalerId);
      const existing = groups.get(item.wholesalerId) ?? {
        wholesalerId: item.wholesalerId,
        wholesalerName: wholesaler?.name ?? "Verified Wholesaler",
        verified: wholesaler?.verified ?? true,
        items: [],
        subtotal: 0,
      };
      existing.items.push(item);
      existing.subtotal += item.unitPrice * item.quantity;
      groups.set(item.wholesalerId, existing);
    }

    return Array.from(groups.values());
  }, [cartItems, wholesalers]);

  const grandTotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0,
      ),
    [cartItems],
  );

  const getProductMeta = (item: CartItem) => {
    const offer = offers.find((o) => o.id === item.storeProductId);
    const product = products.find(
      (p) =>
        p.id === offer?.productId ||
        p.name.toLowerCase() === item.productName.toLowerCase(),
    );
    return {
      moq: offer?.moq ?? 1,
      image:
        product?.image ??
        require("../../../../assets/images/marketlink/indomie.png"),
    };
  };

  const handleLoadSampleCart = () => {
    const sampleOffers = [
      offers.find((o) => o.id === "offer-semo-musa"),
      offers.find((o) => o.id === "offer-oil-musa"),
      offers.find((o) => o.id === "offer-ind-chinedu"),
    ].filter((item): item is NonNullable<typeof item> => Boolean(item));

    for (const offer of sampleOffers) {
      const product = products.find((p) => p.id === offer.productId);
      if (!product) continue;
      dispatch(
        addToCart({
          id: offer.id,
          wholesalerId: offer.wholesalerId,
          storeProductId: offer.id,
          productName: product.name,
          packLabel: offer.packLabel,
          quantity: offer.moq + 2,
          unitPrice: offer.price,
        }),
      );
    }
  };

  const handleProceedCheckout = (supplierId?: string) => {
    setCheckoutDraft({
      supplierId: supplierId ?? groupedSuppliers[0]?.wholesalerId ?? null,
    });
    router.push("/(retailer)/checkout");
  };

  const handleConfirmRemove = (item: CartItem) => {
    AppAlert.alert(
      "Remove Item",
      `Remove ${item.productName} from your Restock Cart?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => dispatch(removeFromCart(item.id)),
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <RetailerHeader />

      <View style={styles.titleBar}>
        <View>
          <Text style={styles.heading}>Restock Cart</Text>
          <Text style={styles.subheading}>
            Grouped by wholesaler for clean checkout
          </Text>
        </View>
        {cartItems.length > 0 ? (
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() =>
              AppAlert.alert("Clear Cart", "Remove all items from your cart?", [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Clear All",
                  style: "destructive",
                  onPress: () => dispatch(clearCart()),
                },
              ])
            }
          >
            <Text style={styles.clearLink}>Clear All</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyCard}>
            <Ionicons name="cart-outline" size={38} color={colors.primary} />
            <Text style={styles.emptyTitle}>Your Restock Cart is empty</Text>
            <Text style={styles.emptySubtitle}>
              Compare live wholesale cartons in Discover or Compare to add stock.
            </Text>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.browseBtn}
              onPress={() => router.push("/(retailer)/(tabs)/home")}
            >
              <Text style={styles.browseBtnText}>Browse Products</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.samplePill}
              onPress={handleLoadSampleCart}
            >
              <Text style={styles.samplePillText}>Load Demo Cart</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {groupedSuppliers.map((group) => (
              <View key={group.wholesalerId} style={styles.supplierGroup}>
                <View style={styles.groupHeader}>
                  <View style={styles.groupTitleWrap}>
                    <Ionicons
                      name="storefront-outline"
                      size={16}
                      color={colors.primary}
                    />
                    <View>
                      <Text style={styles.groupName}>
                        {group.wholesalerName}
                      </Text>
                      <Text style={styles.groupVerified}>
                        {group.verified ? "Verified Wholesaler" : "Wholesaler"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.subtotalBox}>
                    <Text style={styles.subtotalLabel}>SUBTOTAL</Text>
                    <Text style={styles.subtotalValue}>
                      {formatCurrency(group.subtotal)}
                    </Text>
                  </View>
                </View>

                {group.items.map((item, idx) => {
                  const meta = getProductMeta(item);
                  const lineTotal = item.unitPrice * item.quantity;

                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.itemRow,
                        idx < group.items.length - 1 && styles.itemBorder,
                      ]}
                    >
                      <View style={styles.thumbBox}>
                        <Image
                          source={meta.image}
                          style={styles.thumbImg}
                          resizeMode="contain"
                        />
                      </View>

                      <View style={styles.itemBody}>
                        <View style={styles.itemTop}>
                          <Text style={styles.itemName} numberOfLines={2}>
                            {item.productName}
                          </Text>
                          <TouchableOpacity
                            hitSlop={8}
                            onPress={() => handleConfirmRemove(item)}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={16}
                              color={colors.textLight}
                            />
                          </TouchableOpacity>
                        </View>

                        <Text style={styles.itemMeta}>
                          {item.packLabel} • MOQ: {meta.moq}
                        </Text>

                        <View style={styles.itemBottom}>
                          <Text style={styles.itemPrice}>
                            {formatCurrency(lineTotal)}
                          </Text>

                          <View style={styles.stepper}>
                            <TouchableOpacity
                              style={styles.stepBtn}
                              onPress={() => {
                                if (item.quantity > meta.moq) {
                                  dispatch(
                                    updateCartQuantity({
                                      id: item.id,
                                      quantity: item.quantity - 1,
                                    }),
                                  );
                                }
                              }}
                            >
                              <Text style={styles.stepText}>−</Text>
                            </TouchableOpacity>
                            <Text style={styles.qtyVal}>{item.quantity}</Text>
                            <TouchableOpacity
                              style={styles.stepBtn}
                              onPress={() =>
                                dispatch(
                                  updateCartQuantity({
                                    id: item.id,
                                    quantity: item.quantity + 1,
                                  }),
                                )
                              }
                            >
                              <Text style={styles.stepText}>+</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            ))}
          </ScrollView>

          <View style={styles.footer}>
            <View>
              <Text style={styles.totalLabel}>TOTAL</Text>
              <Text style={styles.totalValue}>
                {formatCurrency(grandTotal)}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              style={styles.checkoutBtn}
              onPress={() => handleProceedCheckout()}
            >
              <Text style={styles.checkoutText}>Proceed to Checkout →</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  titleBar: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heading: {
    fontSize: 22,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subheading: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  clearLink: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.error,
  },
  scrollView: {
    flex: 1,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
    maxWidth: 520,
    width: "100%",
    alignSelf: "center",
  },
  supplierGroup: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: "#dbeafe",
  },
  groupTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
  },
  groupName: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  groupVerified: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: typography.fontWeight.semiBold,
  },
  subtotalBox: {
    alignItems: "flex-end",
  },
  subtotalLabel: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
  },
  subtotalValue: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  itemRow: {
    flexDirection: "row",
    padding: spacing.md,
    gap: spacing.md,
    alignItems: "flex-start",
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  thumbBox: {
    width: 60,
    height: 60,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
    padding: 4,
  },
  thumbImg: {
    width: "100%",
    height: "100%",
  },
  itemBody: {
    flex: 1,
    gap: 5,
  },
  itemTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  itemMeta: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  itemBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    overflow: "hidden",
  },
  stepBtn: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
  },
  stepText: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  qtyVal: {
    minWidth: 28,
    textAlign: "center",
    fontSize: 13,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  footer: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },
  totalLabel: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  checkoutBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 10,
  },
  checkoutText: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  emptyCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.md,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 19,
  },
  browseBtn: {
    width: "100%",
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  browseBtnText: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  samplePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    backgroundColor: colors.primaryLight,
  },
  samplePillText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
});
