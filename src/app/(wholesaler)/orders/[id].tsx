import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import * as Clipboard from "expo-clipboard";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  Share,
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
import { formatCurrency } from "@/utils/format";

const DECLINE_REASONS = [
  "Out of stock on requested items",
  "Minimum order quantity not met",
  "Store temporarily closed",
  "Delivery area outside coverage",
] as const;

/**
 * Wholesaler order detail screen handling View Details, Order Confirmed, Order Adjusted,
 * Order Completed, Order Declined, Decline Overlay, and Download Receipt.
 */
export default function WholesalerOrderDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    orders,
    profile,
    confirmOrder,
    declineOrder,
    completeOrder,
    simulateRetailerConfirmAdjusted,
  } = useWholesaler();

  const order = orders.find((item) => item.id === id) ?? orders[0];

  const [declineModalOpen, setDeclineModalOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState<string>(DECLINE_REASONS[0]);
  const [declineNote, setDeclineNote] = useState("");
  const [declineError, setDeclineError] = useState<string | null>(null);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);

  if (!order) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.emptyWrap}>
          <BackButton />
          <Text style={styles.emptyText}>Order not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const orderTotal = order.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );

  const handleConfirmDecline = () => {
    if (!declineReason.trim()) {
      setDeclineError("Please select a reason for declining this order.");
      return;
    }
    setDeclineError(null);
    declineOrder(order.id, declineReason, declineNote.trim() || undefined);
    setDeclineModalOpen(false);
  };

  const receiptText = [
    `MARKETLINK ORDER RECEIPT`,
    `Order ID: ${order.id}`,
    `Store: ${profile.businessName} (${profile.stallAddress})`,
    `Retailer: ${order.retailerName}`,
    `Status: ${order.status}`,
    `Pickup Code: ${order.pickupCode}`,
    ``,
    ...order.items.map(
      (item) =>
        `${item.name} (${item.quantity} × ${formatCurrency(item.unitPrice)}) = ${formatCurrency(item.quantity * item.unitPrice)}`,
    ),
    ``,
    `Total Paid (Offline): ${formatCurrency(orderTotal)}`,
  ].join("\n");

  const handleShareReceipt = async () => {
    try {
      await Share.share({ message: receiptText });
    } catch {
      await Clipboard.setStringAsync(receiptText);
      Alert.alert("Copied", "Order receipt copied to clipboard.");
    }
  };

  const handleCopyReceipt = async () => {
    await Clipboard.setStringAsync(receiptText);
    if (Platform.OS !== "web") {
      Alert.alert("Copied", "Receipt details copied to clipboard.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <BackButton label="Orders" />
        <Text style={styles.topBarTitle}>{order.id}</Text>
        <View style={styles.statusPill}>
          <Text style={styles.statusPillText}>{order.status}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Status-Specific Banner */}
        {order.status === "Confirmed" ? (
          <View style={styles.pickupCard}>
            <Text style={styles.pickupTitle}>Pickup Verification Code</Text>
            <Text style={styles.pickupCode}>{order.pickupCode}</Text>
            <Text style={styles.pickupSubtitle}>
              Confirm this code with the retailer or rider at pickup. Payment is
              settled offline.
            </Text>
          </View>
        ) : null}

        {order.status === "Adjusted" ? (
          <View style={styles.adjustedBanner}>
            <Text style={styles.adjustedTitle}>Adjusted Order Sent</Text>
            <Text style={styles.adjustedSubtitle}>
              {order.retailerName} has been notified of the updated quantities
              and new total ({formatCurrency(orderTotal)}). Waiting for
              retailer confirmation.
            </Text>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.simulateRetailerButton}
              onPress={() => simulateRetailerConfirmAdjusted(order.id)}
            >
              <Text style={styles.simulateRetailerText}>
                Simulate Retailer Confirmation (Testing)
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {order.status === "Completed" ? (
          <View style={styles.completedBanner}>
            <Text style={styles.completedTitle}>
              Picked up by {order.retailerName} • {order.updatedLabel}
            </Text>
            <Text style={styles.completedSubtitle}>
              Pickup code {order.pickupCode} verified at {profile.stallAddress}.
              Payment settled offline.
            </Text>
          </View>
        ) : null}

        {order.status === "Declined" ? (
          <View style={styles.declinedBanner}>
            <Text style={styles.declinedTitle}>
              Declined {order.updatedLabel}
            </Text>
            <Text style={styles.declinedSubtitle}>
              Reason: {order.declineReason || "Unavailable"}. The retailer has
              been notified.
            </Text>
            {order.declineNote ? (
              <Text style={styles.declinedSubtitle}>
                Note: {order.declineNote}
              </Text>
            ) : null}
          </View>
        ) : null}

        {/* Retailer Info Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Retailer Information</Text>
          <Text style={styles.retailerName}>{order.retailerName}</Text>
          <Text style={styles.metaText}>{order.retailerPhone}</Text>
          <Text style={styles.metaText}>{order.retailerAddress}</Text>
        </View>

        {/* Order Items Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Order Items</Text>

          {order.items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemCopy}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>
                  {item.packLabel} × {item.quantity} @{" "}
                  {formatCurrency(item.unitPrice)}
                </Text>
              </View>
              <Text style={styles.itemSubtotal}>
                {formatCurrency(item.quantity * item.unitPrice)}
              </Text>
            </View>
          ))}

          <View style={styles.totalDivider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatCurrency(orderTotal)}</Text>
          </View>
        </View>

        {/* Fulfillment Note Card */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>
            Fulfillment ({order.fulfillmentType})
          </Text>
          <Text style={styles.metaText}>{order.fulfillmentNote}</Text>
        </View>

        {/* Actions by Status */}
        <View style={styles.actionsSection}>
          {order.status === "Pending" ? (
            <>
              <AppButton
                title="Confirm Order"
                variant="accent"
                onPress={() => confirmOrder(order.id)}
              />
              <View style={styles.splitButtons}>
                <View style={styles.flexButton}>
                  <AppButton
                    title="Adjust Quantities"
                    variant="outline"
                    size="sm"
                    onPress={() =>
                      router.push({
                        pathname: "/(wholesaler)/orders/adjust/[id]",
                        params: { id: order.id },
                      })
                    }
                  />
                </View>
                <View style={styles.flexButton}>
                  <AppButton
                    title="Decline"
                    variant="secondary"
                    size="sm"
                    onPress={() => setDeclineModalOpen(true)}
                  />
                </View>
              </View>
            </>
          ) : null}

          {order.status === "Confirmed" ? (
            <>
              <AppButton
                title="Mark as Picked Up / Completed"
                variant="accent"
                onPress={() => completeOrder(order.id)}
              />
              <AppButton
                title="Back to Orders Queue"
                variant="outline"
                onPress={() => router.replace("/(wholesaler)/(tabs)/orders")}
              />
            </>
          ) : null}

          {order.status === "Completed" ? (
            <>
              <AppButton
                title="Download Order Receipt"
                variant="accent"
                onPress={() => setReceiptModalOpen(true)}
              />
              <AppButton
                title="Back to Orders Queue"
                variant="outline"
                onPress={() => router.replace("/(wholesaler)/(tabs)/orders")}
              />
            </>
          ) : null}

          {order.status === "Adjusted" || order.status === "Declined" ? (
            <AppButton
              title="Back to Orders Queue"
              variant="outline"
              onPress={() => router.replace("/(wholesaler)/(tabs)/orders")}
            />
          ) : null}
        </View>
      </ScrollView>

      {/* Decline Order Overlay Modal */}
      <Modal
        visible={declineModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDeclineModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Decline Order</Text>
              <TouchableOpacity
                hitSlop={8}
                onPress={() => setDeclineModalOpen(false)}
              >
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Reason for declining *</Text>
            <View style={styles.reasonList}>
              {DECLINE_REASONS.map((reason) => {
                const selected = declineReason === reason;
                return (
                  <TouchableOpacity
                    key={reason}
                    activeOpacity={0.8}
                    style={[
                      styles.reasonOption,
                      selected && styles.reasonOptionSelected,
                    ]}
                    onPress={() => {
                      setDeclineReason(reason);
                      setDeclineError(null);
                    }}
                  >
                    <Ionicons
                      name={selected ? "radio-button-on" : "radio-button-off"}
                      size={18}
                      color={selected ? colors.primary : colors.textSecondary}
                    />
                    <Text style={styles.reasonText}>{reason}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.modalLabel}>Note to retailer (optional)</Text>
            <TextInput
              style={styles.noteInput}
              multiline
              placeholder="Add a short note for the retailer (optional)..."
              placeholderTextColor={colors.textLight}
              value={declineNote}
              onChangeText={setDeclineNote}
            />
            <FieldError message={declineError} />

            <View style={styles.modalButtons}>
              <AppButton
                title="Confirm Decline"
                variant="accent"
                onPress={handleConfirmDecline}
              />
              <AppButton
                title="Cancel"
                variant="secondary"
                onPress={() => setDeclineModalOpen(false)}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Download Receipt Modal */}
      <Modal
        visible={receiptModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setReceiptModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Order Receipt</Text>
              <TouchableOpacity
                hitSlop={8}
                onPress={() => setReceiptModalOpen(false)}
              >
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.receiptBox}>
              <Text style={styles.receiptStore}>{profile.businessName}</Text>
              <Text style={styles.receiptMeta}>
                {order.id} • Pickup Code {order.pickupCode}
              </Text>
              <Text style={styles.receiptMeta}>
                Retailer: {order.retailerName}
              </Text>

              <View style={styles.totalDivider} />
              {order.items.map((item) => (
                <View key={item.id} style={styles.receiptLine}>
                  <Text style={styles.receiptItemText}>
                    {item.name} × {item.quantity}
                  </Text>
                  <Text style={styles.receiptItemAmount}>
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </Text>
                </View>
              ))}
              <View style={styles.totalDivider} />
              <View style={styles.receiptLine}>
                <Text style={styles.totalLabel}>Total Settled</Text>
                <Text style={styles.totalValue}>
                  {formatCurrency(orderTotal)}
                </Text>
              </View>
            </View>

            <View style={styles.modalButtons}>
              <AppButton
                title="Share via WhatsApp / Apps"
                variant="accent"
                onPress={() => void handleShareReceipt()}
              />
              <AppButton
                title="Copy Receipt Text"
                variant="outline"
                onPress={() => void handleCopyReceipt()}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyWrap: {
    flex: 1,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  emptyText: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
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
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  statusPill: {
    backgroundColor: colors.categorySurface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
  },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  pickupCard: {
    backgroundColor: colors.categorySurface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: "center",
    gap: spacing.xs,
  },
  pickupTitle: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  pickupCode: {
    fontSize: 32,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 6,
    color: colors.text,
  },
  pickupSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 19,
  },
  adjustedBanner: {
    backgroundColor: "#fef3c7",
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  adjustedTitle: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.warning,
  },
  adjustedSubtitle: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 19,
  },
  simulateRetailerButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  simulateRetailerText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  completedBanner: {
    backgroundColor: "#e6f6ee",
    borderRadius: 12,
    padding: spacing.lg,
    gap: 4,
  },
  completedTitle: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.bold,
    color: "#004f35",
  },
  completedSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  declinedBanner: {
    backgroundColor: colors.warningLight,
    borderRadius: 12,
    padding: spacing.lg,
    gap: 4,
  },
  declinedTitle: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.bold,
    color: colors.error,
  },
  declinedSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardHeading: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  retailerName: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  metaText: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
    paddingVertical: 4,
  },
  itemCopy: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  itemMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  itemSubtotal: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  totalDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  totalValue: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  actionsSection: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
  },
  splitButtons: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  flexButton: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(17, 24, 39, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.lg,
  },
  modalCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  reasonList: {
    gap: spacing.xs,
  },
  reasonOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reasonOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.categorySurface,
  },
  reasonText: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
  },
  noteInput: {
    minHeight: 74,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    textAlignVertical: "top",
    fontSize: typography.fontSize.caption,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  modalButtons: {
    gap: spacing.sm,
  },
  receiptBox: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 10,
    padding: spacing.md,
    gap: 6,
  },
  receiptStore: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  receiptMeta: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  receiptLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  receiptItemText: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
  },
  receiptItemAmount: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
});
