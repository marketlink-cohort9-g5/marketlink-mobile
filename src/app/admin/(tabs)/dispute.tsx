import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { useAdmin, type AdminDisputeStatus } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";

type DisputeFilter = "All" | AdminDisputeStatus;

const FILTERS: DisputeFilter[] = ["All", "Open", "Under Review", "Resolved"];

export default function AdminDisputesScreen() {
  const { disputes } = useAdmin();
  const [filter, setFilter] = useState<DisputeFilter>("All");
  const [search, setSearch] = useState("");

  const openCount = 7 + disputes.filter((d) => d.status === "Open").length;
  const reviewCount =
    5 + disputes.filter((d) => d.status === "Under Review").length;
  const resolvedCount =
    9 + disputes.filter((d) => d.status === "Resolved").length;
  const totalCount = openCount + reviewCount + resolvedCount;

  const visible = disputes.filter((item) => {
    if (filter !== "All" && item.status !== filter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.id.toLowerCase().includes(q) ||
      item.retailerName.toLowerCase().includes(q) ||
      item.wholesalerName.toLowerCase().includes(q)
    );
  });

  const badgeColor = (status: AdminDisputeStatus) => {
    if (status === "Resolved") return "#16a34a";
    if (status === "Under Review") return colors.accent;
    return colors.primary;
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.hero}>
        <View style={styles.heroRow}>
          <View style={styles.heroCopy}>
            <Text style={styles.title}>Resolve Disputes</Text>
            <Text style={styles.subtitle}>
              Review and manage reported issues.
            </Text>
          </View>
          <Pressable
            hitSlop={8}
            onPress={() =>
              AppAlert.alert(
                "Dispute Alerts",
                `${openCount} open disputes require admin attention.`,
              )
            }
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={colors.white}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Total Disputes</Text>
            <Text style={styles.statValue}>{totalCount}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Open Dispute</Text>
            <Text style={styles.statValue}>{openCount}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Under Review</Text>
            <Text style={styles.statValue}>{reviewCount}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Resolved</Text>
            <Text style={styles.statValue}>{resolvedCount}</Text>
          </View>
        </View>

        <View style={styles.search}>
          <Ionicons name="search-outline" size={20} color={colors.textLight} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search by dispute ID, retailer or wholesaler"
            placeholderTextColor={colors.textLight}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((item) => (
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
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.list}>
          {visible.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No matching disputes</Text>
              <Text style={styles.emptySubtitle}>
                Try another search term or status filter.
              </Text>
            </View>
          ) : (
            visible.map((item) => (
              <Pressable
                key={item.id}
                style={styles.card}
                onPress={() =>
                  router.push({
                    pathname: "/admin/dispute/[id]",
                    params: { id: item.id },
                  })
                }
              >
                <View style={styles.cardTop}>
                  <View style={styles.cardTitleGroup}>
                    <Text style={styles.id}>{item.id}</Text>
                    <Text style={styles.party}>
                      {item.retailerName} vs {item.wholesalerName}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: badgeColor(item.status) },
                    ]}
                  >
                    <Text style={styles.badgeText}>{item.status}</Text>
                  </View>
                </View>

                <Text style={styles.detail}>{item.summary}</Text>

                <View style={styles.cardBottom}>
                  <Text style={styles.date}>{item.dateLabel}</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={colors.textSecondary}
                  />
                </View>

                <AppButton
                  title="View Details"
                  variant="secondary"
                  size="sm"
                  onPress={() =>
                    router.push({
                      pathname: "/admin/dispute/[id]",
                      params: { id: item.id },
                    })
                  }
                />
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  heroCopy: { flex: 1 },
  title: {
    color: colors.white,
    fontSize: 25,
    fontWeight: typography.fontWeight.bold,
  },
  subtitle: { color: "#dbeafe", marginTop: 3, fontSize: 13 },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: spacing.lg,
    gap: spacing.sm,
  },
  stat: {
    width: "48%",
    height: 74,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.sm,
    justifyContent: "center",
  },
  statLabel: { color: colors.textSecondary, fontSize: 11.5 },
  statValue: {
    fontSize: 22,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  search: {
    height: 46,
    marginHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  searchInput: { flex: 1, color: colors.text },
  filters: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  filter: {
    height: 34,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 17,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.textSecondary, fontSize: 12 },
  filterTextActive: {
    color: colors.white,
    fontWeight: typography.fontWeight.bold,
  },
  list: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  emptyCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.xl,
    alignItems: "center",
    gap: 4,
  },
  emptyTitle: { fontWeight: typography.fontWeight.bold, color: colors.text },
  emptySubtitle: { fontSize: 12.5, color: colors.textSecondary },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  cardTitleGroup: { flex: 1, gap: 2 },
  id: { fontWeight: typography.fontWeight.bold, color: colors.text },
  party: { color: colors.textSecondary, fontSize: 12 },
  badge: {
    height: 22,
    borderRadius: 11,
    paddingHorizontal: spacing.sm,
    justifyContent: "center",
  },
  badgeText: {
    color: colors.white,
    fontSize: 10.5,
    fontWeight: typography.fontWeight.bold,
  },
  detail: { color: colors.textSecondary, fontSize: 12.5 },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  date: { color: colors.textLight, fontSize: 11 },
});
