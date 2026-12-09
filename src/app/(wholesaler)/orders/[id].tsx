import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import * as Clipboard from "expo-clipboard";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Linking,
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
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/format";

const DECLINE_REASONS = [
  "Out of stock",
  "Price changed",
  "Shop closed / Unable to fulfill today",
  "Other reason",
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

  const formattedOrderId = `Order #${order.id.replace(/^#/, "")}`;
  const statusLabel =
    order.status === "Confirmed" ? "Ready for Pickup" : order.status;

  const receiptText = [
    `MARKETLINK ORDER RECEIPT`,
    `${formattedOrderId} • ${statusLabel}`,
    `${profile.marketArea} • ${profile.stallAddress}`,
    `Buyer: ${order.retailerName} (${order.retailerAddress})`,
    `Pickup Code: ${order.pickupCode}${order.status === "Completed" ? " (Verified)" : ""}`,
    `Payment: Settled Offline`,
    ``,
    ...order.items.map(
      (item) =>
        `${item.name} (${item.quantity} × ${formatCurrency(item.unitPrice)}) = ${formatCurrency(item.quantity * item.unitPrice)}`,
    ),
    ``,
    `Total Paid: ${formatCurrency(orderTotal)}`,
  ].join("\n");

  const handleCallRetailer = async () => {
    const tel = order.retailerPhone.replace(/[^+\d]/g, "");
    try {
      await Linking.openURL(`tel:${tel}`);
    } catch {
      AppAlert.alert("Call Retailer", `Phone: ${order.retailerPhone}`);
    }
  };

  const handleWhatsAppRetailer = async () => {
    const digits = order.retailerPhone.replace(/\D/g, "");
    const url = `https://wa.me/${digits}`;
    try {
      await Linking.openURL(url);
    } catch {
      await Clipboard.setStringAsync(order.retailerPhone);
      AppAlert.alert("WhatsApp", "Retailer phone copied to clipboard.");
    }
  };

  const handleShareViaWhatsApp = async () => {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(receiptText)}`;
    try {
      if (Platform.OS === "web") {
        await Linking.openURL(waUrl);
        return;
      }
      const canOpen = await Linking.canOpenURL(waUrl);
      if (canOpen) {
        await Linking.openURL(waUrl);
        return;
      }
      await Share.share({ message: receiptText });
    } catch {
      await Clipboard.setStringAsync(receiptText);
      AppAlert.alert("Copied", "Order receipt copied to clipboard.");
    }
  };

  const handleDownloadPdf = async () => {
    if (Platform.OS === "web" && typeof globalThis.print === "function") {
      globalThis.print();
      return;
    }
    try {
      await Share.share({
        title: `${formattedOrderId} Receipt`,
        message: receiptText,
      });
    } catch {
      await Clipboard.setStringAsync(receiptText);
      AppAlert.alert("Receipt Saved", "Order receipt copied to clipboard.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <BackButton label="Back" />
        <Text style={styles.topBarTitle}>{formattedOrderId}</Text>
        <View
          style={[
            styles.statusPill,
            order.status === "Pending" && styles.statusPillPending,
            order.status === "Adjusted" && styles.statusPillAdjusted,
            order.status === "Declined" && styles.statusPillDeclined,
          ]}
        >
          {order.status === "Completed" ? (
            <Ionicons
              name="checkmark-circle-outline"
              size={14}
              color={colors.primary}
            />
          ) : null}
          <Text
            style={[
              styles.statusPillText,
              order.status === "Pending" && styles.statusPillTextPending,
              order.status === "Adjusted" && styles.statusPillTextAdjusted,
              order.status === "Declined" && styles.statusPillTextDeclined,
            ]}
          >
            {statusLabel}
          </Text>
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
            <View style={styles.pickupHeaderRow}>
              <Text style={styles.pickupLabel}>PICKUP CODE</Text>
              <View style={styles.pickupReadyMeta}>
                <Ionicons
                  name="calendar-outline"
                  size={13}
                  color={colors.primary}
                />
                <Text style={styles.pickupReadyText}>
                  Packed • Ready at {profile.stallAddress}
                </Text>
              </View>
            </View>
            <Text style={styles.pickupCode}>{order.pickupCode}</Text>
            <Text style={styles.pickupSubtitle}>
              Confirm this code with the retailer or rider at pickup. Payment is
              settled offline.
            </Text>
          </View>
        ) : null}

        {order.status === "Adjusted" ? (
          <View style={styles.adjustedBanner}>
            <View style={styles.adjustedHeaderRow}>
              <View style={styles.bannerTitleCluster}>
                <Ionicons
                  name="time-outline"
                  size={18}
                  color={colors.primary}
                />
                <Text style={styles.adjustedTitle}>Adjusted Order Sent</Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.simulateRetailerButton}
                onPress={() => simulateRetailerConfirmAdjusted(order.id)}
              >
                <Text style={styles.simulateRetailerText}>
                  Simulate Confirm
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.adjustedSubtitle}>
              {order.retailerName} has been notified of the updated quantities
              and new total ({formatCurrency(orderTotal)}). Waiting for
              retailer confirmation.
            </Text>
          </View>
        ) : null}

        {order.status === "Completed" ? (
          <View style={styles.completedBanner}>
            <View style={styles.completedTitleRow}>
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color={colors.primary}
              />
              <Text style={styles.completedHeading}>Order Completed</Text>
            </View>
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
            <View style={styles.bannerTitleCluster}>
              <Ionicons
                name="close-circle-outline"
                size={19}
                color={colors.error}
              />
              <Text style={styles.declinedHeading}>Order Declined</Text>
            </View>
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
          <Text style={styles.retailerName}>{order.retailerName}</Text>
          <View style={styles.retailerMetaRow}>
            <Ionicons
              name="location-outline"
              size={14}
              color={colors.textSecondary}
            />
            <Text style={styles.metaText}>{order.retailerAddress}</Text>
          </View>
          <View style={styles.retailerMetaRow}>
            <Ionicons
              name="time-outline"
              size={14}
              color={colors.textSecondary}
            />
            <Text style={styles.metaText}>Placed {order.updatedLabel}</Text>
          </View>

          <View style={styles.contactDivider} />

          <View style={styles.contactActionsRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.contactButton}
              onPress={() => void handleCallRetailer()}
            >
              <Ionicons
                name="call-outline"
                size={15}
                color={colors.primary}
              />
              <Text style={styles.callButtonText}>Call Retailer</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.contactButton}
              onPress={() => void handleWhatsAppRetailer()}
            >
              <Ionicons
                name="chatbox-ellipses-outline"
                size={15}
                color="#15803d"
              />
              <Text style={styles.whatsappButtonText}>WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Order Items Card */}
        <View style={styles.card}>
          <View style={styles.itemsHeaderRow}>
            <Text style={styles.itemsHeading}>
              {order.status === "Adjusted" ? "Updated Items" : "Order Items"} (
              {order.items.length})
            </Text>
            {order.status === "Adjusted" && order.adjustmentReason ? (
              <View style={styles.adjustmentReasonPill}>
                <Text style={styles.adjustmentReasonText}>
                  Reason: {order.adjustmentReason}
                </Text>
              </View>
            ) : order.status === "Pending" || order.status === "Confirmed" ? (
              <TouchableOpacity
                hitSlop={8}
                onPress={() =>
                  router.push({
                    pathname: "/(wholesaler)/orders/adjust/[id]",
                    params: { id: order.id },
                  })
                }
              >
                <Text style={styles.adjustQtyLink}>Adjust Qty</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.itemsDivider} />

          {order.items.map((item, idx) => {
            const wasAdjusted =
              item.originalQuantity !== undefined &&
              item.originalQuantity !== item.quantity;
            return (
              <View
                key={item.id}
                style={[
                  styles.itemRow,
                  idx < order.items.length - 1 && styles.itemRowBorder,
                ]}
              >
                <View style={styles.itemCopy}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  {order.status === "Adjusted" ? (
                    <View style={styles.adjustedItemMetaRow}>
                      <View
                        style={[
                          styles.stockTag,
                          wasAdjusted
                            ? styles.stockTagAdjusted
                            : styles.stockTagFull,
                        ]}
                      >
                        <Text
                          style={[
                            styles.stockTagText,
                            wasAdjusted
                              ? styles.stockTagAdjustedText
                              : styles.stockTagFullText,
                          ]}
                        >
                          {wasAdjusted ? "Adjusted" : "Full stock"}
                        </Text>
                      </View>
                      {wasAdjusted ? (
                        <Text style={styles.itemMeta}>
                          <Text style={styles.strikeText}>
                            Was {item.originalQuantity}
                          </Text>{" "}
                          → {item.quantity} × {formatCurrency(item.unitPrice)}
                        </Text>
                      ) : (
                        <Text style={styles.itemMeta}>
                          {item.quantity} {item.packLabel} ×{" "}
                          {formatCurrency(item.unitPrice)}
                        </Text>
                      )}
                    </View>
                  ) : (
                    <Text style={styles.itemMeta}>
                      {item.quantity} {item.packLabel} ×{" "}
                      {formatCurrency(item.unitPrice)}
                    </Text>
                  )}
                </View>
                <Text style={styles.itemSubtotal}>
                  {formatCurrency(item.quantity * item.unitPrice)}
                </Text>
              </View>
            );
          })}

          <View style={styles.totalDivider} />
          {order.status === "Adjusted" ? (
            <View style={styles.adjustedTotalsWrap}>
              <View style={styles.totalRow}>
                <Text style={styles.originalTotalLabel}>Original Total</Text>
                <Text style={styles.originalTotalValue}>
                  {formatCurrency(
                    order.items.reduce(
                      (sum, item) =>
                        sum +
                        (item.originalQuantity ?? item.quantity) *
                          item.unitPrice,
                      0,
                    ),
                  )}
                </Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>New Total</Text>
                <Text style={styles.totalValue}>
                  {formatCurrency(orderTotal)}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>
                {formatCurrency(orderTotal)}
              </Text>
            </View>
          )}
        </View>

        {/* Fulfillment / Settlement Info Banner */}
        <View style={styles.infoBanner}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={colors.primary}
            style={styles.infoBannerIcon}
          />
          <Text style={styles.infoBannerText}>
            {order.status === "Declined"
              ? "No payment was collected. You can contact the retailer via WhatsApp or phone to suggest an alternative."
              : order.status === "Completed"
                ? `Fulfilled at ${profile.stallAddress} • Offline settlement complete.`
                : order.fulfillmentType === "Pickup"
                  ? `Pickup at your shop (${profile.stallAddress}). Payment is settled offline directly with the retailer.`
                  : `${order.fulfillmentType}: ${order.fulfillmentNote}`}
          </Text>
        </View>
      </ScrollView>

      {/* Sticky Footer Actions */}
      <View style={styles.footerBar}>
        <View style={styles.footerInner}>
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
                    style={styles.declineButton}
                    textStyle={styles.declineButtonText}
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
                title="View Order Receipt"
                variant="outline"
                onPress={() => setReceiptModalOpen(true)}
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
              variant="accent"
              onPress={() => router.replace("/(wholesaler)/(tabs)/orders")}
            />
          ) : null}
        </View>
      </View>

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
              <View style={styles.modalTitleGroup}>
                <Text style={styles.modalTitle}>Decline Order?</Text>
                <Text style={styles.declineModalSubtitle}>
                  Are you sure you want to decline {order.retailerName}&apos;s
                  order (#{order.id})?
                </Text>
              </View>
              <TouchableOpacity
                hitSlop={8}
                onPress={() => setDeclineModalOpen(false)}
              >
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.declineWarningBox}>
              <Ionicons
                name="warning-outline"
                size={16}
                color={colors.error}
                style={styles.infoBannerIcon}
              />
              <Text style={styles.declineWarningText}>
                The retailer will be notified immediately that this order cannot
                be fulfilled.
              </Text>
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
                      color={selected ? colors.error : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.reasonText,
                        selected && styles.reasonTextSelected,
                      ]}
                    >
                      {reason}
                    </Text>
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
                variant="primary"
                style={styles.confirmDeclineBtn}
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
              <View>
                <Text style={styles.modalTitle}>Order Receipt</Text>
                <Text style={styles.receiptSubtitle}>
                  {formattedOrderId} • {statusLabel}
                </Text>
              </View>
              <TouchableOpacity
                hitSlop={8}
                onPress={() => setReceiptModalOpen(false)}
              >
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.receiptHeaderBox}>
              <Text style={styles.receiptBrandTitle}>MarketLink Receipt</Text>
              <View style={styles.receiptHeaderMetaRow}>
                <Text style={styles.receiptStoreMeta}>
                  {profile.marketArea} • {profile.stallAddress}
                </Text>
                <Text style={styles.receiptTimestamp}>{order.updatedLabel}</Text>
              </View>
            </View>

            <View style={styles.receiptSectionCard}>
              <View style={styles.receiptMetaRow}>
                <Text style={styles.receiptMetaLabel}>Buyer</Text>
                <Text style={styles.receiptMetaValue}>
                  {order.retailerName} ({order.retailerAddress})
                </Text>
              </View>
              <View style={styles.receiptMetaRow}>
                <Text style={styles.receiptMetaLabel}>Pickup Code</Text>
                <Text style={styles.receiptPickupValue}>
                  {order.pickupCode}
                  {order.status === "Completed" ? " (Verified)" : ""}
                </Text>
              </View>
              <View style={styles.receiptMetaRow}>
                <Text style={styles.receiptMetaLabel}>Payment</Text>
                <Text style={styles.receiptMetaValueBold}>Settled Offline</Text>
              </View>
            </View>

            <View style={styles.receiptSectionCard}>
              {order.items.map((item) => (
                <View key={item.id} style={styles.receiptLine}>
                  <View style={styles.receiptItemLeft}>
                    <Text style={styles.receiptItemName}>{item.name}</Text>
                    <Text style={styles.receiptItemSub}>
                      {item.quantity} {item.packLabel} ×{" "}
                      {formatCurrency(item.unitPrice)}
                    </Text>
                  </View>
                  <Text style={styles.receiptItemAmount}>
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </Text>
                </View>
              ))}
              <View style={styles.totalDivider} />
              <View style={styles.receiptLine}>
                <Text style={styles.receiptTotalLabel}>Total Paid</Text>
                <Text style={styles.receiptTotalValue}>
                  {formatCurrency(orderTotal)}
                </Text>
              </View>
            </View>

            <View style={styles.modalButtons}>
              <AppButton
                title="Share via WhatsApp"
                variant="accent"
                onPress={() => void handleShareViaWhatsApp()}
              />
              <AppButton
                title="Download PDF"
                variant="outline"
                onPress={() => void handleDownloadPdf()}
              />
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.closeTextButton}
                onPress={() => setReceiptModalOpen(false)}
              >
                <Text style={styles.closeTextLabel}>Close</Text>
              </TouchableOpacity>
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
    gap: spacing.sm,
  },
  topBarTitle: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.categorySurface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  statusPillPending: {
    backgroundColor: "#fef3c7",
  },
  statusPillAdjusted: {
    backgroundColor: "#fef3c7",
  },
  statusPillDeclined: {
    backgroundColor: colors.warningLight,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  statusPillTextPending: {
    color: colors.warning,
  },
  statusPillTextAdjusted: {
    color: colors.warning,
  },
  statusPillTextDeclined: {
    color: colors.error,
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
    backgroundColor: colors.primaryLight,
    borderWidth: 1.5,
    borderColor: "#93c5fd",
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  pickupHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  pickupLabel: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    letterSpacing: 0.6,
  },
  pickupReadyMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  pickupReadyText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.medium,
    color: colors.primary,
  },
  pickupCode: {
    fontSize: 34,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 4,
    color: colors.primary,
    marginVertical: 2,
  },
  pickupSubtitle: {
    fontSize: 12.5,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  adjustedBanner: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1.5,
    borderColor: "#93c5fd",
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  adjustedHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  bannerTitleCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  adjustedTitle: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  adjustedSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  simulateRetailerButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: "center",
  },
  simulateRetailerText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  completedBanner: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1.5,
    borderColor: "#93c5fd",
    borderRadius: 12,
    padding: spacing.lg,
    gap: 6,
  },
  completedTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  completedHeading: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  completedTitle: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
    lineHeight: 19,
  },
  completedSubtitle: {
    fontSize: 12.5,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  declinedBanner: {
    backgroundColor: colors.warningLight,
    borderWidth: 1,
    borderColor: "#fca5a5",
    borderRadius: 12,
    padding: spacing.lg,
    gap: 4,
  },
  declinedHeading: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.error,
  },
  declinedTitle: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  declinedSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  adjustmentReasonPill: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  adjustmentReasonText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.medium,
    color: colors.textSecondary,
  },
  adjustedItemMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  stockTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  stockTagFull: {
    backgroundColor: "#d1fae5",
  },
  stockTagAdjusted: {
    backgroundColor: "#fef3c7",
  },
  stockTagText: {
    fontSize: 10.5,
    fontWeight: typography.fontWeight.semiBold,
  },
  stockTagFullText: {
    color: "#004f35",
  },
  stockTagAdjustedText: {
    color: colors.warning,
  },
  strikeText: {
    textDecorationLine: "line-through",
    color: colors.textLight,
  },
  adjustedTotalsWrap: {
    gap: 4,
  },
  originalTotalLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  originalTotalValue: {
    fontSize: 13,
    color: colors.textSecondary,
    textDecorationLine: "line-through",
  },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  retailerName: {
    fontSize: 17,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    marginBottom: 4,
  },
  retailerMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  contactDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  contactActionsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  contactButton: {
    flex: 1,
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  callButtonText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  whatsappButtonText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  itemsHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemsHeading: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  adjustQtyLink: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  itemsDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginTop: spacing.xs,
    marginBottom: 2,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
    paddingVertical: 10,
  },
  itemRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#eef2ef",
  },
  itemCopy: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 13.5,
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
    paddingTop: 2,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
  },
  infoBannerIcon: {
    marginTop: 1,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  footerBar: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  footerInner: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    gap: spacing.sm,
  },
  splitButtons: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  flexButton: {
    flex: 1,
  },
  declineButton: {
    borderColor: colors.error,
    backgroundColor: colors.error,
  },
  declineButtonText: {
    color: colors.white,
  },
  confirmDeclineBtn: {
    backgroundColor: colors.error,
  },
  modalTitleGroup: {
    flex: 1,
    gap: 3,
  },
  declineModalSubtitle: {
    fontSize: 12.5,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  declineWarningBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    backgroundColor: colors.warningLight,
    borderWidth: 1,
    borderColor: "#fca5a5",
    borderRadius: 8,
    padding: spacing.sm,
  },
  declineWarningText: {
    flex: 1,
    fontSize: 12,
    color: colors.error,
    lineHeight: 17,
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
    maxWidth: 400,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  receiptSubtitle: {
    fontSize: 12.5,
    color: colors.textSecondary,
    marginTop: 2,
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
    borderColor: colors.error,
    backgroundColor: colors.warningLight,
  },
  reasonText: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
  },
  reasonTextSelected: {
    color: colors.error,
    fontWeight: typography.fontWeight.semiBold,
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
  receiptHeaderBox: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 10,
    padding: spacing.md,
    gap: 4,
  },
  receiptBrandTitle: {
    fontSize: 13,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  receiptHeaderMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  receiptStoreMeta: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
  },
  receiptTimestamp: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  receiptSectionCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.md,
    gap: spacing.sm,
  },
  receiptMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  receiptMetaLabel: {
    fontSize: 12.5,
    color: colors.textSecondary,
  },
  receiptMetaValue: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
    textAlign: "right",
  },
  receiptPickupValue: {
    fontSize: 12.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  receiptMetaValueBold: {
    fontSize: 12.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  receiptLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  receiptItemLeft: {
    flex: 1,
    gap: 2,
  },
  receiptItemName: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  receiptItemSub: {
    fontSize: 11.5,
    color: colors.textSecondary,
  },
  receiptItemAmount: {
    fontSize: 13,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  receiptTotalLabel: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  receiptTotalValue: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  closeTextButton: {
    alignSelf: "center",
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
  },
  closeTextLabel: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
});
