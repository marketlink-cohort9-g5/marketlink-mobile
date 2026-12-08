import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

const activities = [
  { icon: "checkmark-circle" as const, title: "PrimeMart Wholesaler", detail: "Verified successfully", time: "2m ago", color: colors.primary },
  { icon: "alert-circle" as const, title: "Dispute #DLT-2547", detail: "Disputed retailer", time: "15m ago", color: colors.accent },
  { icon: "close-circle" as const, title: "Global Trade Hub", detail: "Suspended account", time: "1h ago", color: colors.error },
];

export default function AdminDashboardScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>Admin Dashboard</Text>
            <Text style={styles.title}>Overview</Text>
          </View>
          <Pressable style={styles.notification} accessibilityRole="button">
            <Ionicons name="notifications-outline" size={22} color={colors.text} />
          </Pressable>
        </View>

        <Text style={styles.subtitle}>Verify Wholesalers and manage your marketplace.</Text>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.statPrimary]}><Ionicons name="business-outline" size={24} color={colors.primary} /><Text style={styles.statValue}>842</Text><Text style={styles.statLabel}>Total Wholesalers</Text></View>
          <View style={styles.statCard}><Ionicons name="hourglass-outline" size={24} color={colors.accent} /><Text style={styles.statValue}>27</Text><Text style={styles.statLabel}>Pending Verification</Text></View>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statCard}><Ionicons name="checkmark-circle-outline" size={24} color={colors.primary} /><Text style={styles.statValue}>721</Text><Text style={styles.statLabel}>Verified Business</Text></View>
          <View style={styles.statCard}><Ionicons name="ban-outline" size={24} color={colors.error} /><Text style={styles.statValue}>94</Text><Text style={styles.statLabel}>Suspended</Text></View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activities</Text>
          <Pressable><Text style={styles.seeAll}>See all</Text></Pressable>
        </View>
        {activities.map((item) => (
          <View style={styles.activity} key={item.title}>
            <View style={[styles.activityIcon, { backgroundColor: item.color }]}><Ionicons name={item.icon} size={18} color={colors.white} /></View>
            <View style={styles.activityText}><Text style={styles.activityTitle}>{item.title}</Text><Text style={styles.activityDetail}>{item.detail}</Text></View>
            <Text style={styles.activityTime}>{item.time}</Text>
          </View>
        ))}

        <Pressable style={styles.retailerCard} onPress={() => router.push("/(admin)/(tabs)/business")} accessibilityRole="button">
          <Text style={styles.retailerValue}>620</Text>
          <Text style={styles.retailerLabel}>Total Retailer</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  container: { width: "100%", maxWidth: 500, alignSelf: "center", padding: spacing.lg, gap: spacing.md },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  kicker: { color: colors.primary, fontWeight: typography.fontWeight.semiBold },
  title: { color: colors.text, fontSize: 30, fontWeight: typography.fontWeight.bold },
  notification: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  subtitle: { color: colors.textSecondary, maxWidth: 280 },
  statsRow: { flexDirection: "row", gap: spacing.md },
  statCard: { flex: 1, minHeight: 120, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, justifyContent: "space-between" },
  statPrimary: { borderColor: colors.primary },
  statValue: { fontSize: 28, fontWeight: typography.fontWeight.bold, color: colors.text },
  statLabel: { color: colors.textSecondary, fontSize: 12 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.sm },
  sectionTitle: { fontSize: 20, fontWeight: typography.fontWeight.bold },
  seeAll: { color: colors.primary, fontSize: 12 },
  activity: { flexDirection: "row", alignItems: "center", backgroundColor: colors.white, borderRadius: 10, borderWidth: 1, borderColor: colors.border, padding: spacing.md },
  activityIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", marginRight: spacing.sm },
  activityText: { flex: 1 },
  activityTitle: { fontWeight: typography.fontWeight.bold },
  activityDetail: { color: colors.textSecondary, fontSize: 12 },
  activityTime: { color: colors.textLight, fontSize: 11 },
  retailerCard: { backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: spacing.lg },
  retailerValue: { fontSize: 28, fontWeight: typography.fontWeight.bold },
  retailerLabel: { color: colors.textSecondary },
});
