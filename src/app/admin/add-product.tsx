import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/ui/BackButton";
import { AppButton } from "@/components/ui/AppButton";
import { FileUploadRow } from "@/components/ui/FileUploadRow";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function AddProductScreen() {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("");
  const [wholesaler, setWholesaler] = useState("");
  const [price, setPrice] = useState("");
  const [moq, setMoq] = useState("");
  const [stock, setStock] = useState("");
  const [listed, setListed] = useState(true);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <BackButton label="Add New Product" />
        <Text style={styles.heading}>Upload Product Photo</Text>
        <FileUploadRow
          placeholder="No product photo selected"
          actionLabel="Choose Photo"
          emptyIcon="camera-outline"
          onPress={() => undefined}
        />

        <Text style={styles.label}>Product Name *</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Enter product name" />

        <View style={styles.row}>
          <View style={styles.field}><Text style={styles.label}>SKU *</Text><TextInput style={styles.input} value={sku} onChangeText={setSku} placeholder="ML-BAG-507" /></View>
          <View style={styles.field}><Text style={styles.label}>Category *</Text><TextInput style={styles.input} value={category} onChangeText={setCategory} placeholder="Grains & Staples" /></View>
        </View>

        <Text style={styles.label}>Verified Wholesaler *</Text>
        <TextInput style={styles.input} value={wholesaler} onChangeText={setWholesaler} placeholder="Select a verified wholesaler" />

        <View style={styles.row}>
          <View style={styles.field}><Text style={styles.label}>Unit Price *</Text><TextInput style={styles.input} value={price} onChangeText={setPrice} placeholder="₦0.00" keyboardType="numeric" /></View>
          <View style={styles.field}><Text style={styles.label}>MOQ *</Text><TextInput style={styles.input} value={moq} onChangeText={setMoq} placeholder="10" keyboardType="numeric" /></View>
          <View style={styles.field}><Text style={styles.label}>Available Stock</Text><TextInput style={styles.input} value={stock} onChangeText={setStock} placeholder="100" keyboardType="numeric" /></View>
        </View>

        <View style={styles.visibility}>
          <View><Text style={styles.label}>Listing Visibility</Text><Text style={styles.visibilityText}>Active: Open for wholesale orders</Text></View>
          <Switch value={listed} onValueChange={setListed} trackColor={{ true: colors.primary }} />
        </View>

        <AppButton title="Publish Product" onPress={() => router.back()} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  container: { width: "100%", maxWidth: 500, alignSelf: "center", padding: spacing.xl, gap: spacing.sm },
  heading: { fontSize: 20, fontWeight: typography.fontWeight.bold, marginTop: spacing.md },
  label: { color: colors.text, fontSize: 12, fontWeight: typography.fontWeight.semiBold, marginTop: spacing.sm },
  input: { height: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingHorizontal: spacing.md, marginTop: spacing.xs },
  row: { flexDirection: "row", gap: spacing.sm },
  field: { flex: 1 },
  visibility: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.md, marginVertical: spacing.md },
  visibilityText: { color: colors.textSecondary, fontSize: 11 },
});
