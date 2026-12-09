import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { resetToRoute } from "@/utils/navigation";

export default function AdminDashboardScreen() {
  const { businesses, activities } = useAdmin();

  const pendingCount =
    24 + businesses.filter((b) => b.status === "Pending" || b.status === "Correction").length;
  const approvedCount =
    720 + businesses.filter((b) => b.status === "Approved").length;
  const rejectedCount =
    93 + businesses.filter((b) => b.status === "Rejected").length;
  const totalWholesalers = pendingCount + approvedCount + rejectedCount;

  const variantColor = (variant: "primary" | "accent" | "error") => {
    if (variant === "error") return colors.error;
    if (variant === "accent") return colors.accent;
    return colors.primary;
  };

  const handleExitAdmin = () => {
    if (Platform.OS === "web") {
      resetToRoute("/(auth)/login");
      return;
    }

    Alert.alert("Exit Admin", "Return to the Welcome Back sign-in screen?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => resetToRoute("/(auth)/login"),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>Admin Dashboard</Text>
            <Text style={styles.title}>Overview</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              style={styles.notification}
              accessibilityRole="button"
              onPress={() =>
                Alert.alert(
                  "Notifications",
                  `${pendingCount} wholesaler applications pending review.`,
                )
              }
            >
              <Ionicons
                name="notifications-outline"
                size={22}
                color={colors.text}
              />
            </Pressable>
            <Pressable
              style={styles.notification}
              accessibilityRole="button"
              accessibilityLabel="Log Out"
              onPress={handleExitAdmin}
            >
              <Ionicons
                name="log-out-outline"
                size={22}
                color={colors.error}
              />
            </Pressable>
          </View>
        </View>

        <Text style={styles.subtitle}>
          Verify Wholesaler business before they sell to retailer
        </Text>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.statPrimary]}>
            <Ionicons name="business-outline" size={24} color={colors.primary} />
            <Text style={styles.statValue}>{totalWholesalers}</Text>
            <Text style={styles.statLabel}>Total Wholesalers</Text>
          </View>
          <Pressable
            style={styles.statCard}
            onPress={() => router.push("/admin/(tabs)/business")}
          >
            <Ionicons name="hourglass-outline" size={24} color={colors.accent} />
            <Text style={styles.statValue}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pending Verification</Text>
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color={colors.primary}
            />
            <Text style={styles.statValue}>{approvedCount}</Text>
            <Text style={styles.statLabel}>Verified Business</Text>
          </View>
          <View style={styles.statCard}>
            <Ionicons name="ban-outline" size={24} color={colors.error} />
            <Text style={styles.statValue}>{rejectedCount}</Text>
            <Text style={styles.statLabel}>Suspended</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activities</Text>
          <Pressable onPress={() => router.push("/admin/(tabs)/business")}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        {activities.slice(0, 4).map((item) => (
          <View style={styles.activity} key={item.id}>
            <View
              style={[
                styles.activityIcon,
                { backgroundColor: variantColor(item.variant) },
              ]}
            >
              <Ionicons name={item.icon} size={18} color={colors.white} />
            </View>
            <View style={styles.activityText}>
              <Text style={styles.activityTitle}>{item.title}</Text>
              <Text style={styles.activityDetail}>{item.detail}</Text>
            </View>
            <Text style={styles.activityTime}>{item.time}</Text>
          </View>
        ))}

        <Pressable
          style={styles.retailerCard}
          onPress={() => router.push("/admin/(tabs)/business")}
          accessibilityRole="button"
        >
          <Text style={styles.retailerValue}>620</Text>
          <Text style={styles.retailerLabel}>Total Retailer</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  container: {
    width: "100%",
    maxWidth: 500,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  kicker: {
    color: colors.primary,
    fontWeight: typography.fontWeight.semiBold,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: typography.fontWeight.bold,
  },
  notification: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  subtitle: { color: colors.textSecondary, maxWidth: 300 },
  statsRow: { flexDirection: "row", gap: spacing.md },
  statCard: {
    flex: 1,
    minHeight: 120,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    justifyContent: "space-between",
  },
  statPrimary: { borderColor: colors.primary },
  statValue: {
    fontSize: 28,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  statLabel: { color: colors.textSecondary, fontSize: 12 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.sm,
  },
  sectionTitle: { fontSize: 20, fontWeight: typography.fontWeight.bold },
  seeAll: { color: colors.primary, fontSize: 12, fontWeight: "600" },
  activity: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  activityIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.sm,
  },
  activityText: { flex: 1 },
  activityTitle: { fontWeight: typography.fontWeight.bold, color: colors.text },
  activityDetail: { color: colors.textSecondary, fontSize: 12 },
  activityTime: { color: colors.textLight, fontSize: 11 },
  retailerCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  retailerValue: {
    fontSize: 28,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  retailerLabel: { color: colors.textSecondary },
});
