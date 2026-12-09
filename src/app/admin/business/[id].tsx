import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/ui/BackButton";
import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function WholesalerVerificationDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { businesses } = useAdmin();
  const business =
    businesses.find((item) => item.id === id || item.name === id) ??
    businesses[0];

  const status = business?.status ?? "Pending";
  const badgeStyle =
    status === "Approved"
      ? styles.badgeApproved
      : status === "Rejected"
        ? styles.badgeRejected
        : styles.badgePending;
  const badgeTextStyle =
    status === "Approved"
      ? styles.badgeApprovedText
      : status === "Rejected"
        ? styles.badgeRejectedText
        : styles.badgePendingText;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <BackButton label="Business Details" />
        <View style={[styles.statusBadge, badgeStyle]}>
          <Text style={[styles.statusBadgeText, badgeTextStyle]}>{status}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color={colors.white} />
          </View>
          <View style={styles.profileCopy}>
            <Text style={styles.name}>
              {business?.name || "Mama Gold Limited"}
            </Text>
            <Text style={styles.meta}>
              Business ID: {business?.businessId || "MLW-20261208"}
            </Text>
            <Text style={styles.meta}>
              {business?.marketArea} • {business?.stallAddress}
            </Text>
          </View>
        </View>

        {business?.reviewNote ? (
          <View style={styles.noteBox}>
            <Text style={styles.noteLabel}>Admin Review Note</Text>
            <Text style={styles.noteText}>{business.reviewNote}</Text>
          </View>
        ) : null}

        <View style={styles.grid}>
          {[
            {
              title: "Store Photograph",
              chip: "Uploaded",
              subtitle: "Image Document",
              icon: "image-outline" as const,
            },
            {
              title: "Owner's ID",
              chip: "Uploaded",
              subtitle: "National ID Card",
              icon: "document-text-outline" as const,
            },
            {
              title: "Phone Verification",
              chip: "Verified",
              subtitle: business?.phone || "+234 802 889 1020",
              icon: "call-outline" as const,
            },
            {
              title: "CAC Document",
              chip: "Uploaded",
              subtitle: "Registered Business",
              icon: "shield-checkmark-outline" as const,
            },
          ].map((doc) => (
            <View style={styles.card} key={doc.title}>
              <View style={styles.cardTopRow}>
                <Text style={styles.cardTitle}>{doc.title}</Text>
                <View style={styles.docChip}>
                  <Text style={styles.docChipText}>{doc.chip}</Text>
                </View>
              </View>
              <View style={styles.preview}>
                <Ionicons name={doc.icon} size={28} color={colors.textSecondary} />
              </View>
              <Text style={styles.docSubtitle}>{doc.subtitle}</Text>
            </View>
          ))}
        </View>

        {status === "Pending" || status === "Correction" ? (
          <View style={styles.actionsWrap}>
            <View style={styles.actionsRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.rejectButton}
                onPress={() =>
                  router.push({
                    pathname: "/admin/business/reject/[id]",
                    params: { id: business?.id || "biz-mamagold" },
                  })
                }
              >
                <Ionicons name="close" size={16} color={colors.error} />
                <Text style={styles.rejectButtonText}>Reject</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.approveButton}
                onPress={() =>
                  router.push({
                    pathname: "/admin/business/approve/[id]",
                    params: { id: business?.id || "biz-mamagold" },
                  })
                }
              >
                <Ionicons name="checkmark" size={16} color={colors.white} />
                <Text style={styles.approveButtonText}>Approved</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.correctionLink}
              onPress={() =>
                router.push({
                  pathname: "/admin/business/request-correction/[id]",
                  params: { id: business?.id || "biz-mamagold" },
                })
              }
            >
              <Ionicons
                name="create-outline"
                size={15}
                color={colors.primary}
              />
              <Text style={styles.correctionLinkText}>
                Request Correction
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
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
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: { fontSize: 11.5, fontWeight: typography.fontWeight.bold },
  badgePending: { backgroundColor: "#fef3c7" },
  badgePendingText: { color: colors.warning },
  badgeApproved: { backgroundColor: "#d1fae5" },
  badgeApprovedText: { color: "#004f35" },
  badgeRejected: { backgroundColor: colors.warningLight },
  badgeRejectedText: { color: colors.error },
  container: {
    width: "100%",
    maxWidth: 500,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.lg,
  },
  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#d1d5db",
    alignItems: "center",
    justifyContent: "center",
  },
  profileCopy: { flex: 1, gap: 2 },
  name: { fontSize: 17, fontWeight: typography.fontWeight.bold, color: colors.text },
  meta: { color: colors.textSecondary, fontSize: 12 },
  noteBox: {
    backgroundColor: "#fef3c7",
    borderRadius: 10,
    padding: spacing.md,
    gap: 2,
  },
  noteLabel: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.warning,
  },
  noteText: { fontSize: 12.5, color: colors.text },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  card: {
    width: "48%",
    minHeight: 150,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
  },
  cardTitle: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  docChip: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  docChipText: {
    fontSize: 9.5,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  preview: {
    flex: 1,
    minHeight: 74,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  docSubtitle: { color: colors.textSecondary, fontSize: 11 },
  actionsWrap: { gap: spacing.sm, paddingBottom: spacing.lg },
  actionsRow: { flexDirection: "row", gap: spacing.md },
  rejectButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fca5a5",
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  rejectButtonText: {
    fontSize: 14,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.error,
  },
  approveButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  approveButtonText: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
  },
  correctionLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 6,
  },
  correctionLinkText: {
    fontSize: 13,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
});
