import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function ApproveWholesalerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.card}>
        <View style={styles.icon}><Ionicons name="shield-checkmark" size={44} color={colors.primary} /></View>
        <Text style={styles.title}>Approve Wholesaler?</Text>
        <Text style={styles.text}>Approve {id || "this wholesaler"} so it can sell to retailers on MarketLink.</Text>
        <AppButton title="Approved" onPress={() => router.replace("/(admin)/(tabs)/business")} />
        <AppButton title="Cancel" variant="secondary" onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "rgba(15,23,42,.45)", justifyContent: "center", padding: spacing.lg },
  card: { width: "100%", maxWidth: 440, alignSelf: "center", alignItems: "center", backgroundColor: colors.white, borderRadius: 16, padding: spacing.xxl, gap: spacing.lg },
  icon: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.categorySurface, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 26, fontWeight: typography.fontWeight.bold, textAlign: "center" },
  text: { color: colors.textSecondary, textAlign: "center" },
});
