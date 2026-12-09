import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";
import { formatCurrency } from "@/utils/format";

/**
 * Admin Dispute Details screen matching Figma Dispute Details (#DSP-00124).
 */
export default function AdminDisputeDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { disputes, sendDisputeMessage } = useAdmin();
  const dispute = disputes.find((item) => item.id === id) ?? disputes[0];

  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");

  if (!dispute) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>Dispute not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleSendMessage = () => {
    if (!draftMessage.trim()) return;
    sendDisputeMessage(dispute.id, draftMessage);
    setDraftMessage("");
    setMessageModalOpen(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      {/* Blue Header matching Figma */}
      <View style={styles.heroHeader}>
        <TouchableOpacity
          activeOpacity={0.8}
          hitSlop={8}
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={22} color={colors.white} />
        </TouchableOpacity>
        <Text style={styles.heroTitle}>Dispute Details</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* ID + Reported Time + Status */}
        <View style={styles.idRow}>
          <View>
            <Text style={styles.disputeId}>{dispute.id}</Text>
            <Text style={styles.reportedAt}>{dispute.reportedAt}</Text>
          </View>
          <View
            style={[
              styles.statusPill,
              dispute.status === "Resolved" && styles.statusPillResolved,
            ]}
          >
            <Text
              style={[
                styles.statusPillText,
                dispute.status === "Resolved" && styles.statusPillTextResolved,
              ]}
            >
              {dispute.status}
            </Text>
          </View>
        </View>

        {/* Parties Involved */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>Parties Involved</Text>
          <View style={styles.splitCard}>
            <View style={styles.splitHalf}>
              <Text style={styles.splitLabel}>Retailer</Text>
              <Text style={styles.splitValue}>{dispute.retailerName}</Text>
            </View>
            <View style={styles.verticalDivider} />
            <View style={styles.splitHalf}>
              <Text style={styles.splitLabel}>Wholesaler</Text>
              <Text style={styles.splitValue}>{dispute.wholesalerName}</Text>
            </View>
          </View>
        </View>

        {/* Order Details */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>Order Details</Text>
          <View style={styles.orderCard}>
            <View>
              <Text style={styles.splitLabel}>Order ID</Text>
              <Text style={styles.splitValue}>{dispute.orderId}</Text>
            </View>
            <Text style={styles.orderAmount}>
              {formatCurrency(dispute.orderAmount)}
            </Text>
          </View>
        </View>

        {/* Complaint Description */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>Complaint Description</Text>
          <View style={styles.card}>
            <Text style={styles.complaintText}>{dispute.complaint}</Text>
          </View>
        </View>

        {/* Evidence Uploaded */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeading}>Evidence Uploaded</Text>
            <TouchableOpacity
              onPress={() =>
                AppAlert.alert(
                  "Evidence Files",
                  dispute.evidenceLabels.join(", "),
                )
              }
            >
              <Text style={styles.viewAllLink}>View All ›</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.evidenceGrid}>
            {dispute.evidenceLabels.map((label) => (
              <View key={label} style={styles.evidenceBox}>
                <Ionicons
                  name="image-outline"
                  size={24}
                  color={colors.textSecondary}
                />
                <Text style={styles.evidenceLabel} numberOfLines={1}>
                  {label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Conversation */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionHeading}>Conversation</Text>
          <View style={styles.card}>
            {dispute.messages.length === 0 ? (
              <Text style={styles.emptyMsg}>No messages recorded yet.</Text>
            ) : (
              dispute.messages.map((msg) => (
                <View key={msg.id} style={styles.messageRow}>
                  <View style={styles.msgHeaderRow}>
                    <Text style={styles.msgAuthor}>
                      {msg.senderRole} ({msg.senderName})
                    </Text>
                    <Text style={styles.msgTime}>{msg.timeLabel}</Text>
                  </View>
                  <Text style={styles.msgBody}>{msg.body}</Text>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Resolution Decision Summary if already Resolved */}
        {dispute.status === "Resolved" && dispute.resolutionOutcome ? (
          <View style={styles.resolvedBanner}>
            <Text style={styles.resolvedTitle}>
              Resolution: {dispute.resolutionOutcome}
            </Text>
            {dispute.resolutionNotes ? (
              <Text style={styles.resolvedNote}>{dispute.resolutionNotes}</Text>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.footerBar}>
        <View style={styles.footerInner}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.messageBtn}
            onPress={() => setMessageModalOpen(true)}
          >
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={16}
              color={colors.text}
            />
            <Text style={styles.messageBtnText}>Message</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.resolveBtn}
            onPress={() =>
              router.push({
                pathname: "/admin/dispute/resolve/[id]",
                params: { id: dispute.id },
              })
            }
          >
            <Text style={styles.resolveBtnText}>
              {dispute.status === "Resolved"
                ? "Update Resolution"
                : "Resolve Dispute"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Send Message Overlay */}
      <Modal
        visible={messageModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMessageModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Message Parties</Text>
            <TextInput
              style={styles.modalInput}
              multiline
              placeholder="Write a message to retailer and wholesaler..."
              placeholderTextColor={colors.textLight}
              value={draftMessage}
              onChangeText={setDraftMessage}
            />
            <View style={styles.modalActions}>
              <AppButton
                title="Cancel"
                variant="secondary"
                fullWidth={false}
                style={styles.modalHalfBtn}
                onPress={() => setMessageModalOpen(false)}
              />
              <AppButton
                title="Send"
                fullWidth={false}
                style={styles.modalHalfBtn}
                onPress={handleSendMessage}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  emptyWrap: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { color: colors.textSecondary },
  heroHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backBtn: { padding: 4 },
  heroTitle: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  headerSpacer: { width: 30 },
  container: {
    width: "100%",
    maxWidth: 500,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  idRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  disputeId: {
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  reportedAt: { fontSize: 11.5, color: colors.textSecondary, marginTop: 2 },
  statusPill: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPillResolved: { backgroundColor: "#d1fae5" },
  statusPillText: {
    fontSize: 11.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  statusPillTextResolved: { color: "#004f35" },
  sectionBlock: { gap: 6 },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  viewAllLink: {
    fontSize: 12.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  splitCard: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.white,
    padding: spacing.md,
  },
  splitHalf: { flex: 1, gap: 2 },
  verticalDivider: {
    width: 1,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  splitLabel: { fontSize: 11.5, color: colors.textSecondary },
  splitValue: {
    fontSize: 13.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  orderCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.white,
    padding: spacing.md,
  },
  orderAmount: {
    fontSize: 15,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.white,
    padding: spacing.md,
    gap: spacing.sm,
  },
  complaintText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  evidenceGrid: { flexDirection: "row", gap: spacing.sm },
  evidenceBox: {
    flex: 1,
    minHeight: 84,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.sm,
    gap: 4,
  },
  evidenceLabel: { fontSize: 11, color: colors.textSecondary },
  emptyMsg: { fontSize: 12.5, color: colors.textSecondary },
  messageRow: {
    gap: 2,
    paddingBottom: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: "#eef2ef",
  },
  msgHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  msgAuthor: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  msgTime: { fontSize: 11, color: colors.textLight },
  msgBody: { fontSize: 12.5, color: colors.textSecondary, lineHeight: 18 },
  resolvedBanner: {
    backgroundColor: "#d1fae5",
    borderRadius: 10,
    padding: spacing.md,
    gap: 4,
  },
  resolvedTitle: {
    fontSize: 13.5,
    fontWeight: typography.fontWeight.bold,
    color: "#004f35",
  },
  resolvedNote: { fontSize: 12.5, color: colors.text },
  footerBar: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  footerInner: {
    width: "100%",
    maxWidth: 500,
    alignSelf: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  messageBtn: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  messageBtnText: {
    fontSize: 13.5,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  resolveBtn: {
    flex: 1.4,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  resolveBtnText: {
    fontSize: 13.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    justifyContent: "center",
    padding: spacing.lg,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  modalInput: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    textAlignVertical: "top",
    color: colors.text,
  },
  modalActions: { flexDirection: "row", gap: spacing.sm },
  modalHalfBtn: { flex: 1 },
});
