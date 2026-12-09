import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/format";

const CATEGORIES = [
  "All",
  "Grains & Staples",
  "Cooking Oils",
  "Beverages",
  "Dairy",
] as const;

export default function AdminCatalogueScreen() {
  const { products, toggleProductActive } = useAdmin();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");

  const activeItems = products.filter((p) => p.active).length;
  const inactiveItems = products.length - activeItems;
  const totalCount = 144 + products.length;
  const activeCount = 129 + activeItems;
  const inactiveCount = 15 + inactiveItems;

  const visible = products.filter((item) => {
    const matchesCategory = category === "All" || item.category === category;
    if (!matchesCategory) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.supplier.toLowerCase().includes(q)
    );
  });

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Manage Product{"\n"}Catalogue</Text>
        <Text style={styles.subtitle}>
          Add, edit and maintain standard product information
        </Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total Product</Text>
          <Text style={styles.statValue}>{totalCount}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statLabel, { color: colors.primary }]}>
            Active
          </Text>
          <Text style={[styles.statValue, { color: colors.primary }]}>
            {activeCount}
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Inactive</Text>
          <Text style={[styles.statValue, { color: colors.accent }]}>
            {inactiveCount}
          </Text>
        </View>
      </View>

      <View style={styles.searchRow}>
        <Ionicons name="search-outline" size={20} color={colors.textLight} />
        <TextInput
          style={styles.search}
          value={search}
          onChangeText={setSearch}
          placeholder="Search SKU, product, or wholesaler..."
          placeholderTextColor={colors.textLight}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesScroll}
        contentContainerStyle={styles.categories}
      >
        {CATEGORIES.map((item) => (
          <Pressable
            key={item}
            style={[styles.category, category === item && styles.categoryActive]}
            onPress={() => setCategory(item)}
          >
            <Text
              style={[
                styles.categoryText,
                category === item && styles.categoryTextActive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.list}>
        {visible.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No matching products</Text>
            <Text style={styles.emptySubtitle}>
              Try another category or add a new standard catalogue item.
            </Text>
          </View>
        ) : (
          visible.map((item) => (
            <View key={item.id} style={styles.product}>
              <View style={styles.productTopRow}>
                {item.photoUri ? (
                  <Image
                    source={{ uri: item.photoUri }}
                    style={styles.productPhoto}
                  />
                ) : (
                  <View style={styles.productImage}>
                    <Ionicons
                      name="cube-outline"
                      size={26}
                      color={colors.primary}
                    />
                  </View>
                )}

                <View style={styles.productText}>
                  <Text style={styles.productName}>{item.name}</Text>
                  <Text style={styles.supplier}>
                    {item.supplier} • {item.sku}
                  </Text>
                </View>

                <Switch
                  value={item.active}
                  onValueChange={() => toggleProductActive(item.id)}
                  trackColor={{ false: colors.border, true: colors.accent }}
                  thumbColor={colors.white}
                />
              </View>

              <View style={styles.productBottomRow}>
                <Text style={styles.price}>
                  {formatCurrency(item.price)}{" "}
                  <Text style={styles.stock}>
                    • {item.stock} {item.moqUnit}
                  </Text>
                </Text>

                <View style={styles.cardButtons}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.viewBtn}
                    onPress={() =>
                      AppAlert.alert(
                        item.name,
                        `SKU: ${item.sku}\nCategory: ${item.category}\nSupplier: ${item.supplier}\nPrice: ${formatCurrency(item.price)}\nMOQ: ${item.moq} ${item.moqUnit}\n\n${item.description}`,
                      )
                    }
                  >
                    <Ionicons
                      name="eye-outline"
                      size={13}
                      color={colors.text}
                    />
                    <Text style={styles.viewBtnText}>View</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={styles.editBtn}
                    onPress={() =>
                      router.push({
                        pathname: "/admin/edit-product/[id]",
                        params: { id: item.id },
                      })
                    }
                  >
                    <Ionicons
                      name="create-outline"
                      size={13}
                      color={colors.white}
                    />
                    <Text style={styles.editBtnText}>Edit</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Pressable
        style={styles.fab}
        onPress={() => router.push("/admin/add-product")}
        accessibilityRole="button"
      >
        <Ionicons name="add" size={20} color={colors.white} />
        <Text style={styles.fabText}>Add Product</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  header: {
    padding: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.primaryLight,
  },
  title: {
    fontSize: 25,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subtitle: { color: colors.textSecondary, marginTop: spacing.xs, fontSize: 13 },
  stats: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: colors.white,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statBox: { alignItems: "center" },
  statLabel: { color: colors.textSecondary, fontSize: 11, textAlign: "center" },
  statValue: {
    fontSize: 22,
    fontWeight: typography.fontWeight.bold,
    textAlign: "center",
    color: colors.text,
  },
  searchRow: {
    height: 46,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  search: { flex: 1, color: colors.text },
  categoriesScroll: { flexGrow: 0, marginTop: spacing.sm },
  categories: { paddingHorizontal: spacing.lg, gap: spacing.xs },
  category: {
    height: 32,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  categoryActive: { backgroundColor: colors.text, borderColor: colors.text },
  categoryText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: typography.fontWeight.medium,
  },
  categoryTextActive: {
    color: colors.white,
    fontWeight: typography.fontWeight.bold,
  },
  list: { padding: spacing.lg, gap: spacing.sm, paddingBottom: 92 },
  emptyCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.xl,
    alignItems: "center",
    gap: 4,
  },
  emptyTitle: { fontWeight: typography.fontWeight.bold, color: colors.text },
  emptySubtitle: { fontSize: 12.5, color: colors.textSecondary },
  product: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
  },
  productTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  productImage: {
    width: 52,
    height: 52,
    borderRadius: 8,
    backgroundColor: "#eef2ff",
    alignItems: "center",
    justifyContent: "center",
  },
  productPhoto: {
    width: 52,
    height: 52,
    borderRadius: 8,
  },
  productText: { flex: 1, gap: 2 },
  productName: {
    fontWeight: typography.fontWeight.bold,
    fontSize: 14,
    color: colors.text,
  },
  supplier: { color: colors.textSecondary, fontSize: 11.5 },
  productBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#eef2ef",
  },
  price: {
    color: colors.text,
    fontWeight: typography.fontWeight.bold,
    fontSize: 15,
  },
  stock: {
    color: colors.textSecondary,
    fontWeight: "400",
    fontSize: 11,
  },
  cardButtons: { flexDirection: "row", gap: 6 },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: colors.white,
  },
  viewBtnText: {
    fontSize: 11.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: colors.text,
  },
  editBtnText: {
    fontSize: 11.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.white,
  },
  fab: {
    position: "absolute",
    right: spacing.lg,
    bottom: spacing.lg,
    height: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    borderRadius: 23,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
  },
  fabText: { color: colors.white, fontWeight: typography.fontWeight.bold },
});
