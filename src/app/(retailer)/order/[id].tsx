import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import * as Clipboard from "expo-clipboard";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch } from "react-redux";

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import {
  useRetailer,
  type RetailerOrderStage,
} from "@/context/RetailerContext";
import { addToCart } from "@/store/slices/cartSlice";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/formatCurrency";

const STAGE_CHIPS: { stage: RetailerOrderStage; label: string }[] = [
  { stage: "confirmed", label: "Confirmed" },
  { stage: "packed", label: "Packed" },
  { stage: "picked_up", label: "Picked Up" },
  { stage: "partial", label: "Partial" },
  { stage: "delayed", label: "Delayed" },
  { stage: "declined", label: "Declined" },
];

/**
 * Full Figma Order Lifecycle detail screen supporting all 6 order states:
 * Payment Confirmed, Order Packed, Order Picked Up, Partial Fulfilment, Order Declined, Delivery Delayed.
 */
export default function RetailerOrderDetailScreen() {
  const dispatch = useDispatch();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const {
    orders,
    wholesalers,
    updateOrderStage,
    toggleChecklistItem,
    rateOrder,
    acceptPartialOrder,
    switchDelayedToPickup,
  } = useRetailer();

  const order = useMemo(
    () => orders.find((item) => item.id === id) ?? orders[0],
    [id, orders],
  );

  const originalSubtotal = order.items.reduce(
    (sum, line) => sum + line.quantity * line.unitPrice,
    0,
  );
  const effectiveSubtotal = order.items.reduce(
    (sum, line) =>
      sum + (line.availableQuantity ?? line.quantity) * line.unitPrice,
    0,
  );
  const totalAmount = effectiveSubtotal + order.deliveryFee;
  const shortageSaved = Math.max(0, originalSubtotal - effectiveSubtotal);
  const checkedCount = order.items.filter((line) => line.checked).length;

  const handleCall = async (phone: string, label: string) => {
    try {
      await Linking.openURL(`tel:${phone.replace(/[^+\d]/g, "")}`);
    } catch {
      AppAlert.alert(label, `Phone: ${phone}`);
    }
  };

  const handleWhatsApp = async () => {
    const digits = order.wholesalerPhone.replace(/\D/g, "");
    try {
      await Linking.openURL(`https://wa.me/${digits}`);
    } catch {
      await Clipboard.setStringAsync(order.wholesalerPhone);
      AppAlert.alert("WhatsApp", "Wholesaler phone copied to clipboard.");
    }
  };

  const handleCopyPin = async () => {
    await Clipboard.setStringAsync(order.pickupCode);
    AppAlert.alert("PIN Copied", `Pickup PIN ${order.pickupCode} copied.`);
  };

  const handleOpenMaps = () => {
    AppAlert.alert(
      "Pickup Location",
      `${order.wholesalerName} • ${order.wholesalerStall}, ${order.wholesalerMarket}.`,
    );
  };

  const handleSwitchAlternative = (wholesalerId: string, wholesalerName: string) => {
    for (const line of order.items) {
      dispatch(
        addToCart({
          id: `${wholesalerId}-${line.productId}`,
          wholesalerId,
          storeProductId: `offer-alt-${line.productId}`,
          productName: line.name,
          packLabel: line.packLabel,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
        }),
      );
    }
    AppAlert.alert(
      "Switched Supplier",
      `Items added to Restock Cart with ${wholesalerName}.`,
      [{ text: "Go to Cart", onPress: () => router.push("/(retailer)/(tabs)/cart") }],
    );
  };

  const alternativeSuppliers = wholesalers.filter(
    (w) => w.id !== order.wholesalerId,
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <RetailerHeader showBack title={`Order #${order.id}`} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. PAYMENT CONFIRMED */}
        {order.stage === "confirmed" ? (
          <>
            <View style={styles.blueHero}>
              <Text style={styles.blueKicker}>PAYMENT & ORDER CONFIRMED</Text>
              <Text style={styles.blueTitle}>Order & Payment Confirmed</Text>
              <View style={styles.blueMetaRow}>
                <View>
                  <Text style={styles.blueMetaLbl}>ORDER REFERENCE</Text>
                  <Text style={styles.blueMetaVal}>#{order.id}</Text>
                </View>
                <View style={styles.alignRight}>
                  <Text style={styles.blueMetaLbl}>PAID VIA ESCROW</Text>
                  <Text style={styles.blueMetaVal}>
                    {formatCurrency(totalAmount)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.kicker}>PICKUP LOCATION</Text>
                <TouchableOpacity onPress={handleOpenMaps}>
                  <Text style={styles.linkText}>Open Maps</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.cardTitle}>{order.wholesalerMarket}</Text>
              <Text style={styles.cardSub}>
                {order.wholesalerStall} • {order.wholesalerName}
              </Text>
              <Text style={styles.cardNote}>
                Window: {order.pickupWindow} • {order.etaLabel}
              </Text>
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.outlineBtn}
                  onPress={() =>
                    void handleCall(order.wholesalerPhone, "Call Stall")
                  }
                >
                  <Ionicons name="call-outline" size={15} color={colors.text} />
                  <Text style={styles.outlineBtnText}>Call Stall</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.orangeBtn}
                  onPress={() => void handleWhatsApp()}
                >
                  <Ionicons
                    name="logo-whatsapp"
                    size={15}
                    color={colors.white}
                  />
                  <Text style={styles.orangeBtnText}>WhatsApp Wholesaler</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Order Timeline</Text>
              {[
                { label: "Order Placed", time: order.createdAtLabel, done: true },
                { label: "Payment Verified", time: "Active", done: true, active: true },
                { label: "Packing at Stall", time: "Pending", done: false },
                { label: "Ready for Pickup", time: "Pending", done: false },
              ].map((step, idx, arr) => (
                <View key={step.label} style={styles.timelineRow}>
                  <View style={styles.timelineRail}>
                    <View
                      style={[
                        styles.timelineDot,
                        step.done && styles.timelineDotDone,
                      ]}
                    />
                    {idx < arr.length - 1 ? (
                      <View
                        style={[
                          styles.timelineLine,
                          step.done && styles.timelineLineDone,
                        ]}
                      />
                    ) : null}
                  </View>
                  <View style={styles.timelineCopy}>
                    <Text style={styles.timelineLabel}>{step.label}</Text>
                    <Text style={styles.timelineTime}>{step.time}</Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {/* 2. ORDER PACKED & READY FOR PICKUP */}
        {order.stage === "packed" ? (
          <>
            <View style={styles.blueHero}>
              <View style={styles.rowBetween}>
                <Text style={styles.blueKicker}>READY FOR PICKUP</Text>
                <View style={styles.whitePill}>
                  <Text style={styles.whitePillText}>45 mins Wait</Text>
                </View>
              </View>
              <Text style={styles.blueTitle}>Order Packed & Ready for Pickup</Text>
              <Text style={styles.blueSub}>
                Show the 4-digit PIN below at {order.wholesalerStall} to collect
                your cartons.
              </Text>
            </View>

            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.cardTitle}>{order.wholesalerName}</Text>
                  <Text style={styles.cardSub}>
                    {order.wholesalerStall} • {order.wholesalerMarket}
                  </Text>
                </View>
                <TouchableOpacity style={styles.mapPill} onPress={handleOpenMaps}>
                  <Ionicons name="location-outline" size={14} color={colors.primary} />
                  <Text style={styles.mapPillText}>Map</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.pinCard}>
              <Text style={styles.pinTitle}>Show PIN or QR to Seller</Text>
              <Text style={styles.pinSubtitle}>Order #{order.id}</Text>
              <View style={styles.pinBoxRow}>
                {order.pickupCode.split("").map((digit, index) => (
                  <View key={index} style={styles.pinDigitBox}>
                    <Text style={styles.pinDigit}>{digit}</Text>
                  </View>
                ))}
              </View>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.copyPinBtn}
                onPress={() => void handleCopyPin()}
              >
                <Ionicons name="copy-outline" size={15} color={colors.primary} />
                <Text style={styles.copyPinText}>
                  Copy PIN ({order.pickupCode})
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>Itemized Carton Checklist</Text>
                <Text style={styles.checkCount}>
                  {checkedCount}/{order.items.length} Checked
                </Text>
              </View>
              {order.items.map((line) => (
                <TouchableOpacity
                  key={line.id}
                  activeOpacity={0.8}
                  style={styles.checkItem}
                  onPress={() => toggleChecklistItem(order.id, line.id)}
                >
                  <Ionicons
                    name={line.checked ? "checkbox" : "square-outline"}
                    size={20}
                    color={line.checked ? colors.primary : colors.textLight}
                  />
                  <View style={styles.checkCopy}>
                    <Text style={styles.checkName}>{line.name}</Text>
                    <Text style={styles.checkMeta}>
                      {line.quantity} × {line.packLabel}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.orangeFullBtn}
              onPress={() => updateOrderStage(order.id, "picked_up")}
            >
              <Text style={styles.orangeFullBtnText}>
                Confirm Order Picked Up
              </Text>
            </TouchableOpacity>
          </>
        ) : null}

        {/* 3. ORDER PICKED UP */}
        {order.stage === "picked_up" ? (
          <>
            <View style={styles.softBlueCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.kickerBlue}>ORDER #{order.id}</Text>
                <View style={styles.greenPill}>
                  <Text style={styles.greenPillText}>Completed</Text>
                </View>
              </View>
              <Text style={styles.softTitle}>
                Your order has already been picked up
              </Text>
              <Text style={styles.softSub}>
                Picked up and settled today at 2:45 PM •{" "}
                {order.items.reduce((s, l) => s + l.quantity, 0)} Cartons
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Fulfilment Timeline</Text>
              {[
                { label: "Order Placed", sub: "Submitted by Chidi's Mart", time: "08:15 AM" },
                { label: "Confirmed by Wholesaler", sub: `${order.wholesalerName}`, time: "08:35 AM" },
                { label: "Cartons Packed", sub: "All cartons verified", time: "09:40 AM" },
                { label: "Ready for Pickup", sub: `Staged at ${order.wholesalerStall}`, time: "10:15 AM" },
                { label: "Pickup Verified", sub: `PIN ${order.pickupCode} confirmed`, time: "02:40 PM" },
                { label: "Order Picked Up", sub: "Signed & completed", time: "02:45 PM" },
              ].map((step, idx, arr) => (
                <View key={step.label} style={styles.timelineRow}>
                  <View style={styles.timelineRail}>
                    <View style={[styles.timelineDot, styles.timelineDotDone]} />
                    {idx < arr.length - 1 ? (
                      <View style={[styles.timelineLine, styles.timelineLineDone]} />
                    ) : null}
                  </View>
                  <View style={styles.timelineCopy}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.timelineLabel}>{step.label}</Text>
                      <Text style={styles.timelineTime}>{step.time}</Text>
                    </View>
                    <Text style={styles.cardSub}>{step.sub}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.kicker}>RATE WHOLESALER</Text>
              <Text style={styles.cardTitle}>{order.wholesalerName}</Text>
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    activeOpacity={0.8}
                    onPress={() => {
                      rateOrder(order.id, star);
                      AppAlert.alert(
                        "Rating Saved",
                        `You rated ${order.wholesalerName} ${star} out of 5 stars.`,
                      );
                    }}
                  >
                    <Ionicons
                      name={(order.rating ?? 0) >= star ? "star" : "star-outline"}
                      size={30}
                      color={
                        (order.rating ?? 0) >= star
                          ? colors.accent
                          : colors.textLight
                      }
                    />
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.cardSub}>
                {order.rating
                  ? `Thanks! Rated ${order.rating}/5 stars.`
                  : "Tap a star to rate your experience"}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.outlineFullBtn}
              onPress={() =>
                router.push({
                  pathname: "/(retailer)/report-issue",
                  params: { orderId: order.id },
                })
              }
            >
              <Text style={styles.outlineFullBtnText}>Report Order Issue</Text>
            </TouchableOpacity>
          </>
        ) : null}

        {/* 4. PARTIAL STOCK FULFILMENT */}
        {order.stage === "partial" ? (
          <>
            <View style={styles.orangeBanner}>
              <Text style={styles.orangeKicker}>PARTIAL STOCK UPDATE</Text>
              <Text style={styles.orangeTitle}>
                Partial Stock Available — Order #{order.id}
              </Text>
              <Text style={styles.cardSub}>
                Some items have lower stock than ordered. Review the updated
                quantities and savings below.
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.kicker}>WHOLESALER</Text>
              <Text style={styles.cardTitle}>
                {order.wholesalerName} ({order.wholesalerStall})
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.kicker}>REVISED AVAILABILITY</Text>
              {order.items.map((line) => {
                const avail = line.availableQuantity ?? line.quantity;
                const isPartial = avail < line.quantity;
                return (
                  <View key={line.id} style={styles.revisedRow}>
                    <View style={styles.checkCopy}>
                      <View style={styles.rowBetween}>
                        <Text style={styles.checkName}>{line.name}</Text>
                        <View
                          style={[
                            styles.stockPill,
                            isPartial ? styles.partialPill : styles.fullPill,
                          ]}
                        >
                          <Text
                            style={[
                              styles.stockPillText,
                              isPartial
                                ? styles.partialPillText
                                : styles.fullPillText,
                            ]}
                          >
                            {isPartial ? "Partial" : "Full Stock"}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.cardSub}>
                        {avail} of {line.quantity} Cartons available
                      </Text>
                    </View>
                    <Text style={styles.revisedAmt}>
                      {formatCurrency(avail * line.unitPrice)}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.card}>
              <Text style={styles.kicker}>REVISED ORDER SUMMARY</Text>
              <View style={styles.rowBetween}>
                <Text style={styles.cardSub}>Original Total</Text>
                <Text style={styles.cardSub}>
                  {formatCurrency(originalSubtotal)}
                </Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={styles.cardSub}>Shortage Deduction</Text>
                <Text style={styles.greenPillText}>
                  − {formatCurrency(shortageSaved)}
                </Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>Revised Total</Text>
                <Text style={styles.revisedTotal}>
                  {formatCurrency(effectiveSubtotal)}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.orangeFullBtn}
              onPress={() => {
                acceptPartialOrder(order.id);
                AppAlert.alert(
                  "Revised Order Confirmed",
                  `Confirmed available stock for Order #${order.id}.`,
                );
              }}
            >
              <Text style={styles.orangeFullBtnText}>
                Accept Revised Order ({formatCurrency(effectiveSubtotal)})
              </Text>
            </TouchableOpacity>
          </>
        ) : null}

        {/* 5. ORDER DECLINED */}
        {order.stage === "declined" ? (
          <>
            <View style={styles.redBanner}>
              <View style={styles.redPill}>
                <Text style={styles.redPillText}>OUT OF STOCK AT STALL</Text>
              </View>
              <Text style={styles.redTitle}>Order #{order.id} Declined</Text>
              <Text style={styles.cardSub}>
                {order.declineReason ||
                  `${order.wholesalerName} could not fulfil this batch due to sudden stock depletion.`}
              </Text>
            </View>

            <View style={styles.softBlueCard}>
              <Text style={styles.kickerBlue}>PAYMENT REFUND</Text>
              <Text style={styles.softTitle}>
                {formatCurrency(order.refundAmount ?? totalAmount)} Bank
                Transfer Refund Initiated
              </Text>
              <Text style={styles.softSub}>
                Arrives back in your account within 15 minutes.
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Alternative Wholesalers</Text>
            {alternativeSuppliers.map((alt, idx) => (
              <View key={alt.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={styles.checkCopy}>
                    <Text style={styles.cardTitle}>{alt.name}</Text>
                    <Text style={styles.cardSub}>
                      {alt.stall} • {alt.distanceKm} km away • In Stock
                    </Text>
                  </View>
                  <Text style={styles.revisedAmt}>
                    {formatCurrency(totalAmount + (idx === 0 ? -500 : 1000))}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.orangeFullBtn}
                  onPress={() => handleSwitchAlternative(alt.id, alt.name)}
                >
                  <Text style={styles.orangeFullBtnText}>
                    Switch & Reorder →
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </>
        ) : null}

        {/* 6. DELIVERY DELAYED */}
        {order.stage === "delayed" ? (
          <>
            <View style={styles.orangeBanner}>
              <View style={styles.delayPill}>
                <Text style={styles.delayPillText}>DELAYED</Text>
              </View>
              <Text style={styles.orangeTitle}>
                Delivery Delayed — Order #{order.id}
              </Text>
              <Text style={styles.delayEta}>{order.etaLabel}</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Driver Update</Text>
              <Text style={styles.cardSub}>
                {order.delayNote ||
                  "Heavy traffic along your delivery route delayed dispatch."}
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.kicker}>ASSIGNED DRIVER</Text>
              <Text style={styles.cardTitle}>
                {order.driverName || "Musa Ibrahim"} •{" "}
                {order.driverPhone || "+234 802 555 0192"}
              </Text>
              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.blueBtn}
                  onPress={() =>
                    void handleCall(
                      order.driverPhone || "+234 802 555 0192",
                      "Call Driver",
                    )
                  }
                >
                  <Ionicons name="call-outline" size={15} color={colors.white} />
                  <Text style={styles.blueBtnText}>Call Driver</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.outlineBtn}
                  onPress={() => void handleWhatsApp()}
                >
                  <Text style={styles.outlineBtnText}>WhatsApp Wholesaler</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.outlineBtn}
                onPress={() => {
                  switchDelayedToPickup(order.id);
                  AppAlert.alert(
                    "Switched to Pickup",
                    "Order is now set to Self-Pickup with your pickup PIN.",
                  );
                }}
              >
                <Text style={styles.outlineBtnText}>Switch to Self-Pickup</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.outlineBtn}
                onPress={() =>
                  router.push({
                    pathname: "/(retailer)/report-issue",
                    params: { orderId: order.id },
                  })
                }
              >
                <Text style={styles.outlineBtnText}>Report Issue</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : null}

        {/* Reported Issue Summary if submitted */}
        {order.issue ? (
          <View style={styles.issueCard}>
            <Text style={styles.issueTitle}>
              Reported Issue: {order.issue.issueType}
            </Text>
            <Text style={styles.cardSub}>
              {order.issue.affectedQty} × {order.issue.affectedItemName} •{" "}
              {order.issue.submittedAt}
            </Text>
          </View>
        ) : null}

        {/* Compact Stage Switcher for Live Presentation Testing */}
        <View style={styles.qaBar}>
          <Text style={styles.qaLabel}>Preview State:</Text>
          <View style={styles.qaPills}>
            {STAGE_CHIPS.map((item) => {
              const active = order.stage === item.stage;
              return (
                <TouchableOpacity
                  key={item.stage}
                  activeOpacity={0.8}
                  style={[styles.qaPill, active && styles.qaPillActive]}
                  onPress={() => updateOrderStage(order.id, item.stage)}
                >
                  <Text
                    style={[styles.qaPillText, active && styles.qaPillTextActive]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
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
  blueHero: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  blueKicker: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: "#bfdbfe",
    letterSpacing: 0.6,
  },
  blueTitle: {
    fontSize: 20,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  blueSub: { fontSize: 13, color: "#dbeafe", lineHeight: 18 },
  blueMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
    paddingTop: spacing.sm,
    marginTop: 4,
  },
  blueMetaLbl: { fontSize: 10, color: "#bfdbfe" },
  blueMetaVal: { fontSize: 16, fontWeight: typography.fontWeight.bold, color: colors.white },
  alignRight: { alignItems: "flex-end" },
  whitePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  whitePillText: { fontSize: 11, fontWeight: typography.fontWeight.bold, color: colors.white },
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  kicker: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.textSecondary,
    letterSpacing: 0.4,
  },
  kickerBlue: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  linkText: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: colors.primary },
  cardTitle: { fontSize: 15, fontWeight: typography.fontWeight.bold, color: colors.text },
  cardSub: { fontSize: 12, color: colors.textSecondary, lineHeight: 17 },
  cardNote: { fontSize: 12, fontWeight: typography.fontWeight.medium, color: colors.primary },
  actionRow: { flexDirection: "row", gap: spacing.sm, marginTop: 4 },
  outlineBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: spacing.sm,
  },
  outlineBtnText: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: colors.text },
  orangeBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    backgroundColor: colors.accent,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: spacing.sm,
  },
  orangeBtnText: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: colors.white },
  blueBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: spacing.sm,
  },
  blueBtnText: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: colors.white },
  timelineRow: { flexDirection: "row", gap: spacing.sm },
  timelineRail: { alignItems: "center", width: 16 },
  timelineDot: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: colors.border,
    marginTop: 4,
  },
  timelineDotDone: { backgroundColor: colors.primary },
  timelineLine: { width: 2, flex: 1, minHeight: 20, backgroundColor: colors.border, marginVertical: 2 },
  timelineLineDone: { backgroundColor: colors.primary },
  timelineCopy: { flex: 1, paddingBottom: 10 },
  timelineLabel: { fontSize: 13, fontWeight: typography.fontWeight.bold, color: colors.text },
  timelineTime: { fontSize: 11, color: colors.textSecondary },
  mapPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
  },
  mapPillText: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: colors.primary },
  pinCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: "center",
    gap: spacing.sm,
  },
  pinTitle: { fontSize: 16, fontWeight: typography.fontWeight.bold, color: colors.text },
  pinSubtitle: { fontSize: 12, color: colors.textSecondary },
  pinBoxRow: { flexDirection: "row", gap: spacing.sm, marginVertical: 4 },
  pinDigitBox: {
    width: 48,
    height: 54,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#bfdbfe",
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  pinDigit: { fontSize: 22, fontWeight: typography.fontWeight.bold, color: colors.primary },
  copyPinBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
  },
  copyPinText: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: colors.primary },
  checkCount: { fontSize: 12, fontWeight: typography.fontWeight.bold, color: colors.primary },
  checkItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 6,
  },
  checkCopy: { flex: 1, gap: 2 },
  checkName: { fontSize: 13, fontWeight: typography.fontWeight.bold, color: colors.text },
  checkMeta: { fontSize: 11, color: colors.textSecondary },
  softBlueCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    padding: spacing.lg,
    gap: 5,
  },
  softTitle: { fontSize: 17, fontWeight: typography.fontWeight.bold, color: colors.text },
  softSub: { fontSize: 12, color: colors.textSecondary, lineHeight: 18 },
  greenPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: "#dcfce7",
  },
  greenPillText: { fontSize: 11, fontWeight: typography.fontWeight.bold, color: "#15803d" },
  starsRow: { flexDirection: "row", gap: spacing.sm, paddingVertical: 4 },
  orangeFullBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  orangeFullBtnText: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.white },
  outlineFullBtn: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  outlineFullBtnText: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.text },
  orangeBanner: {
    backgroundColor: "#fff7ed",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#fed7aa",
    padding: spacing.lg,
    gap: 5,
  },
  orangeKicker: { fontSize: 10, fontWeight: typography.fontWeight.bold, color: "#c2410c" },
  orangeTitle: { fontSize: 18, fontWeight: typography.fontWeight.bold, color: colors.text },
  delayPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#ffedd5",
  },
  delayPillText: { fontSize: 10, fontWeight: typography.fontWeight.bold, color: "#c2410c" },
  delayEta: { fontSize: 13, fontWeight: typography.fontWeight.bold, color: "#c2410c" },
  revisedRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 4,
  },
  stockPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  partialPill: { backgroundColor: "#fef3c7" },
  fullPill: { backgroundColor: "#dcfce7" },
  stockPillText: { fontSize: 10, fontWeight: typography.fontWeight.bold },
  partialPillText: { color: "#b45309" },
  fullPillText: { color: "#15803d" },
  revisedAmt: { fontSize: 14, fontWeight: typography.fontWeight.bold, color: colors.text },
  divider: { height: 1, backgroundColor: colors.border },
  revisedTotal: { fontSize: 17, fontWeight: typography.fontWeight.bold, color: colors.primary },
  redBanner: {
    backgroundColor: colors.warningLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#fecaca",
    padding: spacing.lg,
    gap: 6,
  },
  redPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: colors.error,
  },
  redPillText: { fontSize: 10, fontWeight: typography.fontWeight.bold, color: colors.white },
  redTitle: { fontSize: 18, fontWeight: typography.fontWeight.bold, color: colors.error },
  sectionTitle: { fontSize: 15, fontWeight: typography.fontWeight.bold, color: colors.text },
  issueCard: {
    backgroundColor: "#fef3c7",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#fde68a",
    padding: spacing.md,
    gap: 3,
  },
  issueTitle: { fontSize: 13, fontWeight: typography.fontWeight.bold, color: "#92400e" },
  qaBar: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  qaLabel: { fontSize: 11, fontWeight: typography.fontWeight.bold, color: colors.textSecondary },
  qaPills: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  qaPill: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    backgroundColor: colors.primaryLight,
  },
  qaPillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  qaPillText: { fontSize: 11, fontWeight: typography.fontWeight.semiBold, color: colors.primary },
  qaPillTextActive: { color: colors.white },
});
