import { router } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { BackButton } from "@/components/ui/BackButton";
import { FieldError } from "@/components/ui/FieldError";
import { FileUploadRow } from "@/components/ui/FileUploadRow";
import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";
import { requestAndOpenPhotoLibrary } from "@/utils/mediaPicker";

export default function AddProductScreen() {
  const { addProduct } = useAdmin();

  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [photoLabel, setPhotoLabel] = useState<string | undefined>(undefined);
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("Grains & Staples");
  const [wholesaler, setWholesaler] = useState("PrimeMart Wholesaler");
  const [price, setPrice] = useState("");
  const [moq, setMoq] = useState("10");
  const [stock, setStock] = useState("100");
  const [description, setDescription] = useState("");
  const [listed, setListed] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleUploadPhoto = async () => {
    const outcome = await requestAndOpenPhotoLibrary();
    if (outcome.status === "success") {
      setPhotoUri(outcome.file.uri);
      setPhotoLabel(outcome.file.name);
    } else if (outcome.status === "denied" || outcome.status === "error") {
      AppAlert.alert("Photo Upload", outcome.message);
    }
  };

  const handlePublish = () => {
    const numericPrice = Number(price.replace(/[^0-9]/g, ""));
    if (!name.trim()) {
      setError("Please enter product name.");
      return;
    }
    if (!sku.trim()) {
      setError("Please enter SKU code.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Please enter a valid unit price.");
      return;
    }

    addProduct({
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      category: category.trim() || "Grains & Staples",
      supplier: wholesaler.trim() || "Verified Wholesaler",
      price: numericPrice,
      moq: Number(moq.replace(/[^0-9]/g, "")) || 10,
      moqUnit: "bags",
      stock: Number(stock.replace(/[^0-9]/g, "")) || 100,
      description:
        description.trim() || "Standard wholesale listing published by Admin.",
      photoUri,
      active: listed,
    });

    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <BackButton label="Add New Product" />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.subtitle}>Add Marketplace Listing</Text>

        <FileUploadRow
          fileLabel={photoLabel}
          previewUri={photoUri}
          placeholder="Upload Product Photo"
          actionLabel="Choose Photo"
          emptyIcon="camera-outline"
          onPress={() => void handleUploadPhoto()}
        />

        <Text style={styles.label}>Product Name *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={(value) => {
            setName(value);
            setError(null);
          }}
          placeholder="e.g. Golden Penny Rice 50kg"
          placeholderTextColor={colors.textLight}
        />

        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={styles.label}>SKU *</Text>
            <TextInput
              style={styles.input}
              value={sku}
              onChangeText={(value) => {
                setSku(value);
                setError(null);
              }}
              placeholder="ML-BAG-507"
              placeholderTextColor={colors.textLight}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Category *</Text>
            <TextInput
              style={styles.input}
              value={category}
              onChangeText={setCategory}
              placeholder="Grains & Staples"
              placeholderTextColor={colors.textLight}
            />
          </View>
        </View>

        <Text style={styles.label}>Verified Wholesaler *</Text>
        <TextInput
          style={styles.input}
          value={wholesaler}
          onChangeText={setWholesaler}
          placeholder="Select a verified wholesaler"
          placeholderTextColor={colors.textLight}
        />

        <View style={styles.row}>
          <View style={styles.field}>
            <Text style={styles.label}>Unit Price (₦) *</Text>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={(value) => {
                setPrice(value);
                setError(null);
              }}
              placeholder="45000"
              placeholderTextColor={colors.textLight}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>MOQ *</Text>
            <TextInput
              style={styles.input}
              value={moq}
              onChangeText={setMoq}
              placeholder="10"
              placeholderTextColor={colors.textLight}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Available Stock</Text>
            <TextInput
              style={styles.input}
              value={stock}
              onChangeText={setStock}
              placeholder="100"
              placeholderTextColor={colors.textLight}
              keyboardType="numeric"
            />
          </View>
        </View>

        <Text style={styles.label}>Wholesaler Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Pack specifications, batch notes, delivery terms..."
          placeholderTextColor={colors.textLight}
          multiline
        />

        <View style={styles.visibility}>
          <View>
            <Text style={styles.label}>Listing Visibility</Text>
            <Text style={styles.visibilityText}>
              {listed
                ? "Active: Open for wholesale orders"
                : "Inactive: Hidden from catalogue"}
            </Text>
          </View>
          <Switch
            value={listed}
            onValueChange={setListed}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.white}
          />
        </View>

        <FieldError message={error} />
        <AppButton title="Publish Product" onPress={handlePublish} />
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
    gap: spacing.sm,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  label: {
    color: colors.text,
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    marginTop: spacing.xs,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    marginTop: 4,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  textArea: {
    height: 82,
    textAlignVertical: "top",
    paddingTop: spacing.sm,
  },
  row: { flexDirection: "row", gap: spacing.sm },
  field: { flex: 1 },
  visibility: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    marginVertical: spacing.sm,
  },
  visibilityText: { color: colors.textSecondary, fontSize: 11 },
});
