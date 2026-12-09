import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

type BusinessFilter = "Pending" | "Approved" | "Rejected";

export default function AdminBusinessScreen() {
  const { businesses } = useAdmin();
  const [filter, setFilter] = useState<BusinessFilter>("Pending");

  const pendingCount =
    24 + businesses.filter((b) => b.status === "Pending" || b.status === "Correction").length;
  const approvedCount =
    720 + businesses.filter((b) => b.status === "Approved").length;
  const rejectedCount =
    93 + businesses.filter((b) => b.status === "Rejected").length;

  const visible = businesses.filter((item) =>
    filter === "Pending"
      ? item.status === "Pending" || item.status === "Correction"
      : item.status === filter,
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Verification</Text>
        <Text style={styles.subtitle}>Review wholesaler applications.</Text>
      </View>

      <View style={styles.filters}>
        {(
          [
            ["Pending", pendingCount],
            ["Approved", approvedCount],
            ["Rejected", rejectedCount],
          ] as const
        ).map(([item, count]) => (
          <Pressable
            key={item}
            style={[styles.filter, filter === item && styles.filterActive]}
            onPress={() => setFilter(item)}
          >
            <Text
              style={[
                styles.filterText,
                filter === item && styles.filterTextActive,
              ]}
            >
              {item} ({count})
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {visible.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              No {filter.toLowerCase()} applications
            </Text>
            <Text style={styles.emptySubtitle}>
              Reviewed businesses move here automatically.
            </Text>
          </View>
        ) : (
          visible.map((item) => (
            <Pressable
              key={item.id}
              style={styles.businessRow}
              onPress={() =>
                router.push({
                  pathname: "/admin/business/[id]",
                  params: { id: item.id },
                })
              }
            >
              <View style={styles.avatar}>
                <Ionicons name="person" size={22} color={colors.white} />
              </View>
              <View style={styles.businessText}>
                <Text style={styles.businessName}>{item.name}</Text>
                <Text style={styles.businessCategory}>{item.category}</Text>
              </View>
              {item.status === "Correction" ? (
                <View style={styles.correctionPill}>
                  <Text style={styles.correctionPillText}>Correction</Text>
                </View>
              ) : null}
              <Ionicons name="chevron-forward" size={20} color={colors.text} />
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { fontSize: 26, fontWeight: typography.fontWeight.bold, color: colors.text },
  subtitle: { color: colors.textSecondary, marginTop: 2 },
  filters: { flexDirection: "row", gap: spacing.xs, padding: spacing.lg },
  filter: {
    flex: 1,
    minHeight: 40,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  filterActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  filterText: {
    fontSize: 11.5,
    color: colors.textSecondary,
    fontWeight: typography.fontWeight.semiBold,
  },
  filterTextActive: { color: colors.white },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  emptyCard: {
    padding: spacing.xl,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    gap: 4,
  },
  emptyTitle: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  emptySubtitle: { fontSize: 12.5, color: colors.textSecondary },
  businessRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#d1d5db",
    alignItems: "center",
    justifyContent: "center",
  },
  businessText: { flex: 1 },
  businessName: {
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    fontSize: 15,
  },
  businessCategory: { color: colors.textSecondary, fontSize: 12 },
  correctionPill: {
    backgroundColor: "#fef3c7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  correctionPillText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.warning,
  },
});
