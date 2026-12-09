import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { ScrollView, StyleSheet, Text, View, type DimensionValue } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

const TOP_CATEGORIES: [string, DimensionValue][] = [
  ["Grains & Staples", "38%"],
  ["Cooking Oils", "26%"],
  ["Indomie & Pasta", "21%"],
  ["Dairy", "15%"],
];

export default function AdminAnalyticsScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.subtitle}>Marketplace performance overview</Text>
        <View style={styles.grid}>
          <View style={styles.metric}><Text style={styles.metricLabel}>Total Revenue</Text><Text style={styles.metricValue}>₦2.4M</Text><Text style={styles.change}>+12.5%</Text></View>
          <View style={styles.metric}><Text style={styles.metricLabel}>Active Orders</Text><Text style={styles.metricValue}>1,284</Text><Text style={styles.change}>+8.2%</Text></View>
          <View style={styles.metric}><Text style={styles.metricLabel}>New Retailers</Text><Text style={styles.metricValue}>620</Text><Text style={styles.change}>+18.4%</Text></View>
          <View style={styles.metric}><Text style={styles.metricLabel}>Completion Rate</Text><Text style={styles.metricValue}>94%</Text><Text style={styles.change}>+2.1%</Text></View>
        </View>
        <View style={styles.chartCard}>
          <Text style={styles.cardTitle}>Monthly Revenue</Text>
          <View style={styles.chart}>
            {[35, 48, 42, 62, 55, 76, 68, 88, 82, 96, 90, 100].map((height, index) => (
              <View key={index} style={styles.barColumn}><View style={[styles.bar, { height: `${height}%` }]} /></View>
            ))}
          </View>
          <View style={styles.months}><Text>Jan</Text><Text>Jun</Text><Text>Dec</Text></View>
        </View>
        <View style={styles.activityCard}>
          <View style={styles.cardHeader}><Text style={styles.cardTitle}>Top Categories</Text><Ionicons name="ellipsis-horizontal" size={20} /></View>
          {TOP_CATEGORIES.map(([name, percent]) => (
            <View style={styles.categoryRow} key={name}><Text style={styles.categoryName}>{name}</Text><View style={styles.progressTrack}><View style={[styles.progress, { width: percent }]} /></View><Text style={styles.percent}>{percent}</Text></View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  container: { width: "100%", maxWidth: 500, alignSelf: "center", padding: spacing.lg, gap: spacing.md },
  title: { fontSize: 28, fontWeight: typography.fontWeight.bold },
  subtitle: { color: colors.textSecondary, marginTop: -spacing.sm },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  metric: { width: "48%", minHeight: 112, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md },
  metricLabel: { color: colors.textSecondary, fontSize: 12 },
  metricValue: { fontSize: 24, fontWeight: typography.fontWeight.bold, marginTop: spacing.sm },
  change: { color: "#16a34a", fontSize: 12, fontWeight: typography.fontWeight.bold },
  chartCard: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md },
  cardTitle: { fontSize: 17, fontWeight: typography.fontWeight.bold },
  chart: { height: 180, flexDirection: "row", alignItems: "flex-end", gap: 5, marginTop: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  barColumn: { flex: 1, height: "100%", justifyContent: "flex-end" },
  bar: { width: "70%", alignSelf: "center", backgroundColor: colors.primary, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  months: { flexDirection: "row", justifyContent: "space-between", color: colors.textSecondary, marginTop: spacing.xs },
  activityCard: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md, gap: spacing.md, marginBottom: 40 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  categoryRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  categoryName: { width: 110, fontSize: 12 },
  progressTrack: { flex: 1, height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: "hidden" },
  progress: { height: 8, backgroundColor: colors.primary, borderRadius: 4 },
  percent: { width: 36, textAlign: "right", fontSize: 12, fontWeight: typography.fontWeight.bold },
});
