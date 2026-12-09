import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { BackButton } from "@/components/ui/BackButton";
import { FieldError } from "@/components/ui/FieldError";
import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

/**
 * Admin Edit Product screen matching Figma Edit Product.
 */
export default function AdminEditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, updateProduct } = useAdmin();
  const product = products.find((item) => item.id === id) ?? products[0];

  const [name, setName] = useState(product?.name || "");
  const [category, setCategory] = useState(product?.category || "");
  const [priceText, setPriceText] = useState(String(product?.price || 0));
  const [moqText, setMoqText] = useState(String(product?.moq || 5));
  const [description, setDescription] = useState(product?.description || "");
  const [active, setActive] = useState(product?.active ?? true);
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const parsedPrice = Number(priceText.replace(/[^0-9]/g, ""));
    if (!name.trim()) {
      setError("Product name is required.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Enter a valid unit price.");
      return;
    }

    if (product) {
      updateProduct(product.id, {
        name: name.trim(),
        category: category.trim() || product.category,
        price: parsedPrice,
        moq: Number(moqText.replace(/[^0-9]/g, "")) || product.moq,
        description: description.trim(),
        active,
      });
    }
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <BackButton label="Edit Product" />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subtitle}>Modify Standard Product Details</Text>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Product Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={(value) => {
              setName(value);
              setError(null);
            }}
            placeholder="Dangote Refined Sugar (50kg)"
            placeholderTextColor={colors.textLight}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Category</Text>
          <TextInput
            style={styles.input}
            value={category}
            onChangeText={setCategory}
            placeholder="Grains & Staples"
            placeholderTextColor={colors.textLight}
          />
        </View>

        <View style={styles.row}>
          <View style={styles.halfField}>
            <Text style={styles.label}>Price (₦)</Text>
            <TextInput
              style={styles.input}
              value={priceText}
              onChangeText={(value) => {
                setPriceText(value);
                setError(null);
              }}
              keyboardType="numeric"
              placeholder="75000"
              placeholderTextColor={colors.textLight}
            />
          </View>
          <View style={styles.halfField}>
            <Text style={styles.label}>
              MOQ ({product?.moqUnit || "Bags"})
            </Text>
            <TextInput
              style={styles.input}
              value={moqText}
              onChangeText={setMoqText}
              keyboardType="numeric"
              placeholder="5"
              placeholderTextColor={colors.textLight}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Description & Specs</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            multiline
            placeholder="Enter detailed product specifications..."
            placeholderTextColor={colors.textLight}
          />
        </View>

        <View style={styles.visibilityCard}>
          <View style={styles.visibilityCopy}>
            <Text style={styles.label}>Listing Visibility</Text>
            <Text style={styles.visibilityHint}>
              {active
                ? "Active: Open for wholesale order"
                : "Inactive: Hidden from marketplace"}
            </Text>
          </View>
          <Switch
            value={active}
            onValueChange={setActive}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.white}
          />
        </View>

        <FieldError message={error} />
        <AppButton title="Save Changes" onPress={handleSave} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  topBar: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  container: {
    width: "100%",
    maxWidth: 500,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  subtitle: { fontSize: 13, color: colors.textSecondary },
  fieldGroup: { gap: 6 },
  label: {
    fontSize: 12.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: "top",
    paddingTop: spacing.md,
  },
  row: { flexDirection: "row", gap: spacing.md },
  halfField: { flex: 1, gap: 6 },
  visibilityCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.md,
  },
  visibilityCopy: { flex: 1, gap: 2 },
  visibilityHint: { fontSize: 11.5, color: colors.primary },
});
