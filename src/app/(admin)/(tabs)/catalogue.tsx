import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { formatCurrency } from "@/utils/format";

const products = [
  { name: "Golden Penny Semovita (10kg)", supplier: "An Bamaso Agro Distributor", price: 14000, stock: "1000 MOQ bags", active: true },
  { name: "Dangote Refined Sugar (50kg)", supplier: "Dangote Distributor", price: 12500, stock: "5 bags", active: true },
  { name: "Power Oil (25 litres)", supplier: "Sally Food Supplies", price: 18000, stock: "20 cartons", active: false },
];

export default function AdminCatalogueScreen() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [editing, setEditing] = useState(false);
  const [newProduct, setNewProduct] = useState(false);
  const [listed, setListed] = useState(true);
  const visible = products.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <View><Text style={styles.title}>Manage Product{`\n`}Catalogue</Text><Text style={styles.subtitle}>Add, edit and maintain standard product information</Text></View>
      </View>
      <View style={styles.stats}>
        <View><Text style={styles.statLabel}>Total Product</Text><Text style={styles.statValue}>148</Text></View>
        <View><Text style={[styles.statLabel, { color: colors.primary }]}>Active</Text><Text style={[styles.statValue, { color: colors.primary }]}>132</Text></View>
        <View><Text style={styles.statLabel}>Inactive</Text><Text style={[styles.statValue, { color: colors.accent }]}>16</Text></View>
      </View>
      <View style={styles.searchRow}>
        <Ionicons name="search-outline" size={20} color={colors.textLight} />
        <TextInput style={styles.search} value={search} onChangeText={setSearch} placeholder="Search SKU, product, or wholesaler..." />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
        {["All", "Cooking Oils", "Beverages", "Dairy"].map((item) => (
          <Pressable key={item} style={[styles.category, category === item && styles.categoryActive]} onPress={() => setCategory(item)}>
            <Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={styles.list}>
        {visible.map((item) => (
          <Pressable key={item.name} style={styles.product} onPress={() => setEditing(true)}>
            <View style={styles.productImage}><Ionicons name="cube-outline" size={28} color={colors.primary} /></View>
            <View style={styles.productText}><Text style={styles.productName}>{item.name}</Text><Text style={styles.supplier}>{item.supplier}</Text><Text style={styles.price}>{formatCurrency(item.price)} <Text style={styles.stock}>• {item.stock}</Text></Text></View>
            <Switch value={item.active} onValueChange={() => undefined} trackColor={{ true: colors.primary }} />
          </Pressable>
        ))}
      </ScrollView>
      <Pressable style={styles.fab} onPress={() => router.push("/(admin)/add-product")} accessibilityRole="button"><Ionicons name="add" size={22} color={colors.white} /><Text style={styles.fabText}>Add Product</Text></Pressable>

      <Modal visible={editing || newProduct} transparent animationType="slide" onRequestClose={() => { setEditing(false); setNewProduct(false); }}>
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalCard}>
            <View style={styles.modalHeader}><Pressable onPress={() => { setEditing(false); setNewProduct(false); }}><Ionicons name="arrow-back" size={24} color={colors.text} /></Pressable><Text style={styles.modalTitle}>{editing ? "Edit Product" : "Add New Product"}</Text></View>
            <Text style={styles.fieldLabel}>Product Name *</Text><TextInput style={styles.input} defaultValue={editing ? "Dangote Refined Sugar (50kg)" : ""} placeholder="e.g. May Seed Cotton Oil" />
            <View style={styles.fieldRow}><View style={styles.field}><Text style={styles.fieldLabel}>SKU *</Text><TextInput style={styles.input} placeholder="ML-BAG-507" /></View><View style={styles.field}><Text style={styles.fieldLabel}>Category *</Text><TextInput style={styles.input} placeholder="Grains & Staples" /></View></View>
            <View style={styles.fieldRow}><View style={styles.field}><Text style={styles.fieldLabel}>Unit Price</Text><TextInput style={styles.input} placeholder="₦0.00" keyboardType="numeric" /></View><View style={styles.field}><Text style={styles.fieldLabel}>Available Stock</Text><TextInput style={styles.input} placeholder="100" keyboardType="numeric" /></View></View>
            <Text style={styles.fieldLabel}>Description & Specs</Text><TextInput style={[styles.input, styles.textArea]} multiline placeholder="Add product details..." />
            <View style={styles.visibility}><View><Text style={styles.fieldLabel}>Listing Visibility</Text><Text style={styles.visibilityText}>Active: Open for wholesale order</Text></View><Switch value={listed} onValueChange={setListed} trackColor={{ true: colors.primary }} /></View>
            <AppButton title={editing ? "Save Changes" : "Publish Product"} onPress={() => { setEditing(false); setNewProduct(false); }} />
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  header: { padding: spacing.lg, paddingBottom: spacing.sm, backgroundColor: colors.white },
  title: { fontSize: 26, fontWeight: typography.fontWeight.bold },
  subtitle: { color: colors.textSecondary, marginTop: spacing.xs },
  stats: { flexDirection: "row", justifyContent: "space-around", backgroundColor: colors.white, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  statLabel: { color: colors.textSecondary, fontSize: 11, textAlign: "center" },
  statValue: { fontSize: 22, fontWeight: typography.fontWeight.bold, textAlign: "center" },
  searchRow: { height: 48, margin: spacing.lg, marginBottom: spacing.sm, flexDirection: "row", alignItems: "center", backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: spacing.md, gap: spacing.sm },
  search: { flex: 1 },
  categories: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  category: { height: 34, borderWidth: 1, borderColor: colors.border, borderRadius: 17, paddingHorizontal: spacing.md, alignItems: "center", justifyContent: "center" },
  categoryActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  categoryText: { color: colors.textSecondary, fontSize: 12 },
  categoryTextActive: { color: colors.white, fontWeight: typography.fontWeight.bold },
  list: { padding: spacing.lg, gap: spacing.sm, paddingBottom: 90 },
  product: { flexDirection: "row", alignItems: "center", backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md },
  productImage: { width: 58, height: 58, borderRadius: 8, backgroundColor: "#eef2ff", alignItems: "center", justifyContent: "center", marginRight: spacing.sm },
  productText: { flex: 1 },
  productName: { fontWeight: typography.fontWeight.bold, fontSize: 13 },
  supplier: { color: colors.textSecondary, fontSize: 11 },
  price: { color: colors.text, fontWeight: typography.fontWeight.bold, marginTop: spacing.xs },
  stock: { color: colors.textSecondary, fontWeight: "400", fontSize: 10 },
  fab: { position: "absolute", right: spacing.lg, bottom: spacing.lg, height: 48, flexDirection: "row", alignItems: "center", gap: spacing.xs, borderRadius: 24, backgroundColor: colors.primary, paddingHorizontal: spacing.lg },
  fabText: { color: colors.white, fontWeight: typography.fontWeight.bold },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(15,23,42,.45)", justifyContent: "flex-end" },
  modalCard: { maxHeight: "92%", backgroundColor: colors.white, padding: spacing.xl, gap: spacing.sm },
  modalHeader: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.sm },
  modalTitle: { fontSize: 20, fontWeight: typography.fontWeight.bold },
  fieldLabel: { color: colors.text, fontWeight: typography.fontWeight.semiBold, fontSize: 12, marginTop: spacing.xs },
  input: { height: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: spacing.md, marginTop: spacing.xs },
  textArea: { height: 90, textAlignVertical: "top", paddingTop: spacing.md },
  fieldRow: { flexDirection: "row", gap: spacing.sm },
  field: { flex: 1 },
  visibility: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.md, marginVertical: spacing.sm },
  visibilityText: { color: colors.textSecondary, fontSize: 11 },
});
