import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import { FileUploadRow } from "@/components/ui/FileUploadRow";
import { useRetailer } from "@/context/RetailerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";
import {
  formatFileLabel,
  requestAndOpenPhotoLibrary,
  type PickedMediaFile,
} from "@/utils/mediaPicker";

const ISSUE_TYPES = [
  "Missing Cartons",
  "Damaged Packaging",
  "Wrong Item",
  "Expired Stock",
] as const;

/**
 * Retailer Report Order Issue screen matching Figma Report issue frame.
 */
export default function ReportOrderIssueScreen() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const { orders, submitOrderIssue } = useRetailer();

  const order = useMemo(
    () => orders.find((item) => item.id === orderId) ?? orders[0],
    [orderId, orders],
  );

  const [issueType, setIssueType] = useState<string>(ISSUE_TYPES[0]);
  const [selectedLineId, setSelectedLineId] = useState<string>(
    order.items[0]?.id ?? "",
  );
  const [missingQty, setMissingQty] = useState(1);
  const [notes, setNotes] = useState("");
  const [photoFile, setPhotoFile] = useState<PickedMediaFile | null>(null);

  const handleUploadPhoto = async () => {
    const outcome = await requestAndOpenPhotoLibrary();
    if (outcome.status === "success") {
      setPhotoFile(outcome.file);
    } else if (outcome.status === "denied" || outcome.status === "error") {
      AppAlert.alert("Photo Upload", outcome.message);
    }
  };

  const handleSubmit = () => {
    const affectedItem =
      order.items.find((item) => item.id === selectedLineId) ?? order.items[0];
    submitOrderIssue(order.id, {
      issueType,
      affectedItemName: affectedItem?.name ?? "Order Items",
      affectedQty: missingQty,
      notes: notes.trim() || undefined,
      photoUri: photoFile?.uri,
      submittedAt: "Just now",
    });

    AppAlert.alert(
      "Issue Reported",
      `Dispute ticket opened for Order #${order.id} (${issueType}). Admin & ${order.wholesalerName} have been notified.`,
      [{ text: "Done", onPress: () => router.back() }],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <RetailerHeader showBack title="Report Order Issue" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topCard}>
          <View style={styles.orderPill}>
            <Text style={styles.orderPillText}>ORDER #{order.id}</Text>
          </View>
          <Text style={styles.heading}>Report Order Issue</Text>
          <Text style={styles.subheading}>
            Supplier: {order.wholesalerName} ({order.wholesalerStall})
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Select Issue Type</Text>
          <View style={styles.chipsRow}>
            {ISSUE_TYPES.map((type) => {
              const active = issueType === type;
              return (
                <TouchableOpacity
                  key={type}
                  activeOpacity={0.8}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setIssueType(type)}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Affected Items</Text>
          {order.items.map((line) => {
            const selected = line.id === selectedLineId;
            return (
              <View
                key={line.id}
                style={[styles.itemCard, selected && styles.itemCardSelected]}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.itemSelectRow}
                  onPress={() => setSelectedLineId(line.id)}
                >
                  <Ionicons
                    name={selected ? "checkbox" : "square-outline"}
                    size={20}
                    color={selected ? colors.primary : colors.textLight}
                  />
                  <View style={styles.itemCopy}>
                    <Text style={styles.itemName}>{line.name}</Text>
                    <Text style={styles.itemSub}>
                      Ordered: {line.quantity} {line.packLabel}
                    </Text>
                  </View>
                </TouchableOpacity>

                {selected ? (
                  <View style={styles.qtyRow}>
                    <Text style={styles.qtyLabel}>
                      {missingQty} Carton(s) Affected
                    </Text>
                    <View style={styles.stepper}>
                      <TouchableOpacity
                        style={styles.stepBtn}
                        onPress={() =>
                          setMissingQty((prev) => Math.max(1, prev - 1))
                        }
                      >
                        <Text style={styles.stepText}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.qtyVal}>{missingQty}</Text>
                      <TouchableOpacity
                        style={styles.stepBtn}
                        onPress={() =>
                          setMissingQty((prev) =>
                            Math.min(line.quantity, prev + 1),
                          )
                        }
                      >
                        <Text style={styles.stepText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Photo Evidence</Text>
          <FileUploadRow
            fileLabel={formatFileLabel(photoFile)}
            previewUri={photoFile?.uri}
            emptyIcon="camera-outline"
            placeholder="Attach photo of affected cartons (Optional)"
            actionLabel={photoFile ? "Replace" : "Upload"}
            onPress={() => void handleUploadPhoto()}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Additional Details</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Describe what happened at pickup or delivery..."
            placeholderTextColor={colors.textLight}
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.submitBtn}
          onPress={handleSubmit}
        >
          <Text style={styles.submitBtnText}>Submit Issue Report</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surfaceMuted },
  scrollView: { flex: 1 },
  container: {
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  topCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 6,
  },
  orderPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: colors.primaryLight,
  },
  orderPillText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  heading: {
    fontSize: 20,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subheading: { fontSize: 12, color: colors.textSecondary },
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  sectionTitle: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.text },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 12, fontWeight: typography.fontWeight.semiBold, color: colors.textSecondary },
  chipTextActive: { color: colors.white },
  itemCard: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  itemCardSelected: { borderColor: colors.primary, backgroundColor: "#f8fbff" },
  itemSelectRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  itemCopy: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.text },
  itemSub: { fontSize: 12, color: colors.textSecondary },
  qtyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  qtyLabel: { fontSize: 12, fontWeight: typography.fontWeight.semiBold, color: colors.primary },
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
  stepText: { fontSize: 15, fontWeight: typography.fontWeight.bold, color: colors.text },
  qtyVal: { minWidth: 26, textAlign: "center", fontSize: 13, fontWeight: typography.fontWeight.bold },
  notesInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.md,
    minHeight: 74,
    fontSize: 13,
    color: colors.text,
    textAlignVertical: "top",
  },
  submitBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnText: { fontSize: 15, fontWeight: typography.fontWeight.bold, color: colors.white },
});
