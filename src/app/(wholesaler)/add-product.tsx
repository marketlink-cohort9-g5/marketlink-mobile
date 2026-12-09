import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { BackButton } from "@/components/ui/BackButton";
import { FieldError } from "@/components/ui/FieldError";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

const CATEGORIES = [
  "Noodles",
  "Beverages",
  "Cooking Oil",
  "Detergent",
  "Grains & Rice",
  "Food Staples",
] as const;

const PACK_UNITS = ["Carton", "Bag", "Keg (25L)", "Crate", "Pack"] as const;

interface AddProductErrors {
  name?: string;
  category?: string;
  brand?: string;
  price?: string;
}

/**
 * Wholesaler product creation screen matching Figma Wholesaler Add Product with Publish & Draft modals.
 */
export default function WholesalerAddProductScreen() {
  const { addProduct } = useWholesaler();

  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("");
  const [showCategories, setShowCategories] = useState(false);
  const [brand, setBrand] = useState("");
  const [priceText, setPriceText] = useState("11500");
  const [packUnit, setPackUnit] = useState<string>("Carton");
  const [showUnits, setShowUnits] = useState(false);
  const [moq, setMoq] = useState(5);
  const [stock, setStock] = useState(50);
  const [errors, setErrors] = useState<AddProductErrors>({});
  const [modalMode, setModalMode] = useState<"published" | "draft" | null>(null);

  const unitWord = packUnit.split(" ")[0].toLowerCase();
  const moqUnitLabel = moq === 1 ? unitWord : `${unitWord}s`;

  const clearError = (field: keyof AddProductErrors) => {
    setErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev,
    );
  };

  const handleSubmit = (isDraft: boolean) => {
    if (!isDraft) {
      const nextErrors: AddProductErrors = {};
      if (!name.trim()) nextErrors.name = "Enter product name.";
      if (!category) nextErrors.category = "Select a product category.";
      if (!brand.trim()) nextErrors.brand = "Enter product brand.";
      const numericPrice = Number(priceText.replace(/[^0-9]/g, ""));
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        nextErrors.price = "Enter a valid unit price.";
      }

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }
    }

    const parsedPrice = Number(priceText.replace(/[^0-9]/g, "")) || 11500;
    addProduct({
      name: name.trim() || "Untitled Product",
      brand: brand.trim() || "MarketLink Brand",
      category: category || "Food Staples",
      packLabel: packUnit,
      price: parsedPrice,
      stock,
      moq,
      isDraft,
    });

    setModalMode(isDraft ? "draft" : "published");
  };

  const handleModalDone = () => {
    setModalMode(null);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <BackButton label="Back" />
        <Text style={styles.topBarTitle}>Add Product</Text>
        <View style={styles.topBarIconWrap}>
          <Ionicons name="cube-outline" size={22} color={colors.primary} />
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.subtitle}>
            List an FMCG product so retailers can discover and order from your
            shop.
          </Text>

          {/* Product Details Card */}
          <View style={styles.card}>
            <View style={styles.field}>
              <Text style={styles.label}>Product Name *</Text>
              <TextInput
                style={[styles.input, Boolean(errors.name) && styles.inputError]}
                placeholder="e.g. Indomie Hungryman 40×70g"
                placeholderTextColor={colors.textLight}
                value={name}
                onChangeText={(value) => {
                  setName(value);
                  clearError("name");
                }}
              />
              <FieldError message={errors.name} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Category *</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.selectInput,
                  Boolean(errors.category) && styles.inputError,
                ]}
                onPress={() => {
                  setShowUnits(false);
                  setShowCategories((prev) => !prev);
                }}
              >
                <Text
                  style={[
                    styles.selectText,
                    !category && styles.selectPlaceholder,
                  ]}
                >
                  {category || "Select category"}
                </Text>
                <Ionicons
                  name={showCategories ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
              {showCategories ? (
                <View style={styles.dropdown}>
                  {CATEGORIES.map((item) => (
                    <TouchableOpacity
                      key={item}
                      activeOpacity={0.75}
                      style={[
                        styles.dropdownOption,
                        category === item && styles.dropdownOptionActive,
                      ]}
                      onPress={() => {
                        setCategory(item);
                        setShowCategories(false);
                        clearError("category");
                      }}
                    >
                      <Text
                        style={[
                          styles.dropdownText,
                          category === item && styles.dropdownTextActive,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}
              <FieldError message={errors.category} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Brand *</Text>
              <TextInput
                style={[styles.input, Boolean(errors.brand) && styles.inputError]}
                placeholder="e.g. Indomie"
                placeholderTextColor={colors.textLight}
                value={brand}
                onChangeText={(value) => {
                  setBrand(value);
                  clearError("brand");
                }}
              />
              <FieldError message={errors.brand} />
            </View>
          </View>

          {/* Pricing, Pack Unit & Stock Section */}
          <View style={styles.pricingCard}>
            <View style={styles.twoColRow}>
              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Price per Unit *</Text>
                <View
                  style={[
                    styles.currencyInputWrap,
                    Boolean(errors.price) && styles.inputError,
                  ]}
                >
                  <Text style={styles.currencyPrefix}>₦</Text>
                  <TextInput
                    style={styles.currencyInput}
                    placeholder="11,500"
                    placeholderTextColor={colors.textLight}
                    keyboardType="numeric"
                    value={priceText}
                    onChangeText={(value) => {
                      setPriceText(value.replace(/[^0-9]/g, ""));
                      clearError("price");
                    }}
                  />
                </View>
                <FieldError message={errors.price} />
              </View>

              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>Unit / Pack Size *</Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.selectInput}
                  onPress={() => {
                    setShowCategories(false);
                    setShowUnits((prev) => !prev);
                  }}
                >
                  <Text style={styles.selectText}>{packUnit}</Text>
                  <Ionicons
                    name={showUnits ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {showUnits ? (
              <View style={styles.dropdown}>
                {PACK_UNITS.map((unit) => (
                  <TouchableOpacity
                    key={unit}
                    activeOpacity={0.75}
                    style={[
                      styles.dropdownOption,
                      packUnit === unit && styles.dropdownOptionActive,
                    ]}
                    onPress={() => {
                      setPackUnit(unit);
                      setShowUnits(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownText,
                        packUnit === unit && styles.dropdownTextActive,
                      ]}
                    >
                      {unit}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}

            <View style={styles.field}>
              <Text style={styles.label}>Minimum Order Quantity (MOQ) *</Text>
              <View style={styles.fullStepperBox}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  hitSlop={10}
                  onPress={() => setMoq((prev) => Math.max(1, prev - 1))}
                >
                  <Ionicons name="remove" size={18} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.stepperValue}>
                  {moq} {moqUnitLabel}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.75}
                  hitSlop={10}
                  onPress={() => setMoq((prev) => prev + 1)}
                >
                  <Ionicons name="add" size={18} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Available Stock Quantity *</Text>
              <View style={styles.fullStepperBox}>
                <TouchableOpacity
                  activeOpacity={0.75}
                  hitSlop={10}
                  onPress={() => setStock((prev) => Math.max(0, prev - 5))}
                >
                  <Ionicons name="remove" size={18} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.stepperValue}>{stock}</Text>
                <TouchableOpacity
                  activeOpacity={0.75}
                  hitSlop={10}
                  onPress={() => setStock((prev) => prev + 5)}
                >
                  <Ionicons name="add" size={18} color={colors.text} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={styles.actions}>
            <AppButton
              title="Publish Product"
              variant="accent"
              onPress={() => handleSubmit(false)}
            />
            <AppButton
              title="Save as Draft"
              variant="outline"
              onPress={() => handleSubmit(true)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Confirmation Overlay (Published / Draft Saved) */}
      <Modal
        visible={modalMode !== null}
        transparent
        animationType="fade"
        onRequestClose={handleModalDone}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.modalBackdrop}
          onPress={handleModalDone}
        >
          <View style={styles.modalCard}>
            {modalMode === "draft" ? (
              <Ionicons
                name="document-text"
                size={40}
                color={colors.primary}
              />
            ) : (
              <View style={styles.modalBadge}>
                <Ionicons name="checkmark" size={28} color={colors.white} />
              </View>
            )}
            <Text style={styles.modalTitle}>
              {modalMode === "draft"
                ? "Draft Saved!"
                : "Products Published Successfully!"}
            </Text>
            <Text style={styles.modalBody}>
              {modalMode === "draft"
                ? "Your product has been saved as a draft. You can return anytime to complete and publish it."
                : "Your product has been successfully published and is now available for retailers to discover and order."}
            </Text>
            <View style={styles.modalDoneWrap}>
              <AppButton
                title="Done"
                variant="outline"
                size="sm"
                onPress={handleModalDone}
              />
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topBarTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  topBarIconWrap: {
    width: 44,
    alignItems: "flex-end",
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  subtitle: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  pricingCard: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: "#60a5fa",
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  twoColRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    fontSize: typography.fontSize.body,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  currencyInputWrap: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  currencyPrefix: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  currencyInput: {
    flex: 1,
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  inputError: {
    borderColor: colors.error,
  },
  selectInput: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectText: {
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  selectPlaceholder: {
    color: colors.textLight,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.white,
    overflow: "hidden",
  },
  dropdownOption: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  dropdownOptionActive: {
    backgroundColor: colors.categorySurface,
  },
  dropdownText: {
    fontSize: typography.fontSize.caption,
    color: colors.text,
  },
  dropdownTextActive: {
    color: colors.primary,
    fontWeight: typography.fontWeight.semiBold,
  },
  fullStepperBox: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepperValue: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  actions: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  modalCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.xl,
    alignItems: "center",
    gap: spacing.md,
  },
  modalBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    textAlign: "center",
  },
  modalBody: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  modalDoneWrap: {
    width: "100%",
    marginTop: spacing.xs,
  },
});
