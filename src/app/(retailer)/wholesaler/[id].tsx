import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  Image,
  Linking,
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
} from "@/context/RetailerContext";
import { addToCart } from "@/store/slices/cartSlice";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/formatCurrency";

const STORE_CATEGORIES: RetailerCategory[] = [
  "All Items",
  "Grains & Rice",
  "Cooking Oil",
  "Indomie Noodles",
  "Dairy",
];

/**
 * Wholesaler Profile screen matching Figma Wholesaler profile frame.
 */
export default function WholesalerProfileScreen() {
  const dispatch = useDispatch();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { wholesalers, offers, products } = useRetailer();

  const wholesaler = useMemo(
    () => wholesalers.find((item) => item.id === id) ?? wholesalers[0],
    [id, wholesalers],
  );

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<RetailerCategory>("All Items");
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});

  const storeCatalog = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return offers
      .filter((offer) => offer.wholesalerId === wholesaler.id)
      .map((offer) => ({
        offer,
        product: products.find((p) => p.id === offer.productId),
      }))
      .filter((entry) => {
        if (!entry.product) return false;
        if (category !== "All Items" && entry.product.category !== category) {
          return false;
        }
        if (!normalized) return true;
        return (
          entry.product.name.toLowerCase().includes(normalized) ||
          entry.product.category.toLowerCase().includes(normalized)
        );
      });
  }, [category, offers, products, query, wholesaler.id]);

  const handleCall = async () => {
    try {
      await Linking.openURL(`tel:${wholesaler.phone.replace(/[^+\d]/g, "")}`);
    } catch {
      AppAlert.alert("Call Wholesaler", `Phone: ${wholesaler.phone}`);
    }
  };

  const handleWhatsApp = async () => {
    const digits = wholesaler.phone.replace(/\D/g, "");
    try {
      await Linking.openURL(`https://wa.me/${digits}`);
    } catch {
      AppAlert.alert("WhatsApp", `Message ${wholesaler.name} on ${wholesaler.phone}`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <RetailerHeader showBack title="Wholesaler Profile" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Top Store Summary Card */}
        <View style={styles.bannerCard}>
          <View style={styles.bannerTop}>
            <View style={styles.storeAvatar}>
              <Ionicons name="storefront" size={28} color={colors.primary} />
            </View>
            <View style={styles.bannerCopy}>
              {wholesaler.verified ? (
                <View style={styles.verifiedPill}>
                  <Ionicons
                    name="checkmark-circle"
                    size={12}
                    color={colors.primary}
                  />
                  <Text style={styles.verifiedText}>VERIFIED WHOLESALER</Text>
                </View>
              ) : null}
              <Text style={styles.storeTitle}>
                {wholesaler.name} ({wholesaler.stall})
              </Text>
              <Text style={styles.storeSubtitle}>
                ★ {wholesaler.rating.toFixed(1)} ({wholesaler.ordersCountLabel}) •{" "}
                {wholesaler.market}
              </Text>
            </View>
          </View>

          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{wholesaler.onTimeRate}</Text>
              <Text style={styles.metricLbl}>On-Time</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{wholesaler.fulfilmentRate}</Text>
              <Text style={styles.metricLbl}>Fulfilment</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>
                {formatCurrency(wholesaler.minOrder)}
              </Text>
              <Text style={styles.metricLbl}>Min Order</Text>
            </View>
          </View>

          <View style={styles.contactRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.contactBtn}
              onPress={() => void handleWhatsApp()}
            >
              <Ionicons name="logo-whatsapp" size={16} color="#15803d" />
              <Text style={styles.contactBtnText}>WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.contactBtn}
              onPress={() => void handleCall()}
            >
              <Ionicons name="call-outline" size={16} color={colors.primary} />
              <Text style={styles.contactBtnText}>Call</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Store Search */}
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={18}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search SKUs & brands in this store..."
            placeholderTextColor={colors.textLight}
            value={query}
            onChangeText={setQuery}
          />
        </View>

        {/* Store Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {STORE_CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <TouchableOpacity
                key={item}
                activeOpacity={0.8}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setCategory(item)}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.catalogHeader}>
          <Text style={styles.catalogTitle}>Wholesale Catalog</Text>
          <Text style={styles.catalogCount}>{storeCatalog.length} items</Text>
        </View>

        {storeCatalog.map(({ offer, product }) => {
          if (!product) return null;
          const qty = qtyMap[offer.id] ?? offer.moq;

          return (
            <View key={offer.id} style={styles.catalogCard}>
              <View style={styles.catalogTop}>
                <View style={styles.thumbBox}>
                  <Image
                    source={product.image}
                    style={styles.thumbImg}
                    resizeMode="contain"
                  />
                </View>

                <View style={styles.catalogInfo}>
                  <Text style={styles.stockTag}>
                    {offer.stockCount} IN STOCK
                  </Text>
                  <Text style={styles.productTitle}>{product.name}</Text>
                  <Text style={styles.productSub}>
                    {offer.packLabel} • MOQ {offer.moq}
                  </Text>
                  <Text style={styles.price}>{formatCurrency(offer.price)}</Text>
                </View>
              </View>

              <View style={styles.catalogActions}>
                <View style={styles.stepper}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() =>
                      setQtyMap((prev) => ({
                        ...prev,
                        [offer.id]: Math.max(offer.moq, qty - 1),
                      }))
                    }
                  >
                    <Text style={styles.stepBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyValue}>{qty}</Text>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() =>
                      setQtyMap((prev) => ({
                        ...prev,
                        [offer.id]: qty + 1,
                      }))
                    }
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  style={styles.addBtn}
                  onPress={() => {
                    dispatch(
                      addToCart({
                        id: offer.id,
                        wholesalerId: wholesaler.id,
                        storeProductId: offer.id,
                        productName: product.name,
                        packLabel: offer.packLabel,
                        quantity: qty,
                        unitPrice: offer.price,
                      }),
                    );
                    AppAlert.alert(
                      "Added to Cart",
                      `${qty} × ${product.name} added to your Restock Cart.`,
                    );
                  }}
                >
                  <Text style={styles.addBtnText}>Add to Cart</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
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
  bannerCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  bannerTop: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
  },
  storeAvatar: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerCopy: {
    flex: 1,
    gap: 4,
  },
  verifiedPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: colors.primaryLight,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  storeTitle: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  storeSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  metricsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  metricBox: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  metricVal: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  metricLbl: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  contactRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  contactBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  contactBtnText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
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
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  chipRow: {
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.white,
  },
  catalogHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catalogTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  catalogCount: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  catalogCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  catalogTop: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
  },
  thumbBox: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: colors.surfaceMuted,
    padding: 6,
  },
  thumbImg: {
    width: "100%",
    height: "100%",
  },
  catalogInfo: {
    flex: 1,
    gap: 3,
  },
  stockTag: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: "#15803d",
  },
  productTitle: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  productSub: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  price: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  catalogActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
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
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
  },
  stepBtnText: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  qtyValue: {
    minWidth: 32,
    textAlign: "center",
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  addBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: colors.accent,
  },
  addBtnText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
});
