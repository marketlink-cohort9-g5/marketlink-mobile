import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { BackButton } from "@/components/ui/BackButton";
import { useWholesaler } from "@/context/WholesalerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { formatCurrency } from "@/utils/format";

/**
 * Wholesaler quick price and stock editor matching Figma Wholesaler Prices & Stock.
 */
export default function WholesalerPricesAndStockScreen() {
  const { products, updateProductsStockAndPrice } = useWholesaler();

  const [drafts, setDrafts] = useState<
    Record<string, { priceText: string; stockText: string }>
  >(() =>
    Object.fromEntries(
      products.map((item) => [
        item.id,
        { priceText: String(item.price), stockText: String(item.stock) },
      ]),
    ),
  );

  const handleFieldChange = (
    id: string,
    field: "priceText" | "stockText",
    value: string,
  ) => {
    const digitsOnly = value.replace(/[^0-9]/g, "");
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        priceText: prev[id]?.priceText ?? "0",
        stockText: prev[id]?.stockText ?? "0",
        [field]: digitsOnly,
      },
    }));
  };

  const handleSave = () => {
    const updates = products.map((item) => {
      const draft = drafts[item.id];
      const nextPrice = Number(draft?.priceText || item.price);
      const nextStock = Number(draft?.stockText ?? item.stock);
      return {
        id: item.id,
        price: Number.isFinite(nextPrice) && nextPrice > 0 ? nextPrice : item.price,
        stock: Number.isFinite(nextStock) && nextStock >= 0 ? nextStock : item.stock,
      };
    });

    updateProductsStockAndPrice(updates);

    if (Platform.OS === "web") {
      router.back();
      return;
    }

    Alert.alert(
      "Prices & Stock Saved",
      "Your updated prices and stock levels are now live.",
      [{ text: "Done", onPress: () => router.back() }],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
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
          <BackButton />

          <View style={styles.headerBlock}>
            <Text style={styles.heading}>Prices and Stock</Text>
            <Text style={styles.subtitle}>
              Tap a value to change it. Save when done.
            </Text>
          </View>

          <View style={styles.list}>
            {products.map((item) => {
              const draft = drafts[item.id] ?? {
                priceText: String(item.price),
                stockText: String(item.stock),
              };
              const parsedPrice = Number(draft.priceText || 0);
              const parsedStock = Number(draft.stockText || 0);
              const isEdited =
                parsedPrice !== item.price || parsedStock !== item.stock;
              const isOut = parsedStock <= 0;

              return (
                <View key={item.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardTitleGroup}>
                      <Text style={styles.productName}>{item.name}</Text>
                      <Text style={styles.productPack}>
                        {item.packLabel}
                        {isOut ? ` • ${formatCurrency(parsedPrice)}` : ""}
                      </Text>
                    </View>

                    {isEdited ? (
                      <View style={styles.editedBadge}>
                        <Text style={styles.editedBadgeText}>Edited</Text>
                      </View>
                    ) : isOut ? (
                      <View style={styles.outBadge}>
                        <Text style={styles.outBadgeText}>Out of stock</Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.inputsRow}>
                    <View style={styles.inputCol}>
                      <Text style={styles.inputLabel}>Price per carton (₦)</Text>
                      <TextInput
                        style={styles.input}
                        value={draft.priceText}
                        onChangeText={(value) =>
                          handleFieldChange(item.id, "priceText", value)
                        }
                        keyboardType="numeric"
                        placeholder="0"
                        placeholderTextColor={colors.textLight}
                      />
                    </View>

                    <View style={styles.inputCol}>
                      <Text style={styles.inputLabel}>Stock (cartons)</Text>
                      <TextInput
                        style={styles.input}
                        value={draft.stockText}
                        onChangeText={(value) =>
                          handleFieldChange(item.id, "stockText", value)
                        }
                        keyboardType="numeric"
                        placeholder="0"
                        placeholderTextColor={colors.textLight}
                      />
                    </View>
                  </View>

                  <Text style={styles.updatedLabel}>{item.updatedLabel}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.infoNote}>
            <Text style={styles.infoNoteText}>
              Retailers who saved a product are notified when its price drops
              or it is back in stock.
            </Text>
          </View>

          <AppButton
            title="Save Changes"
            variant="accent"
            onPress={handleSave}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
  scrollView: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.xl,
    gap: spacing.lg,
  },
  headerBlock: {
    gap: 4,
  },
  heading: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
  },
  list: {
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  cardTitleGroup: {
    flex: 1,
    gap: 2,
  },
  productName: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  productPack: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  editedBadge: {
    backgroundColor: colors.categorySurface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  editedBadgeText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  outBadge: {
    backgroundColor: colors.warningLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  outBadgeText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.warning,
  },
  inputsRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  inputCol: {
    flex: 1,
    gap: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.textSecondary,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  updatedLabel: {
    fontSize: 12,
    color: colors.textLight,
  },
  infoNote: {
    backgroundColor: colors.categorySurface,
    borderRadius: 10,
    padding: spacing.md,
  },
  infoNoteText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
});
