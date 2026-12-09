import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function ApproveWholesalerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { businesses, approveBusiness } = useAdmin();
  const business = businesses.find((b) => b.id === id || b.name === id);

  const handleApprove = () => {
    if (business) {
      approveBusiness(business.id);
    }
    router.replace("/admin/(tabs)/business");
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.card}>
        <View style={styles.icon}>
          <Ionicons name="shield-checkmark" size={40} color={colors.primary} />
        </View>
        <Text style={styles.title}>Approve Wholesaler?</Text>
        <Text style={styles.text}>
          Are you sure you want to approve{" "}
          {business?.name || "this wholesaler"}? This business will become an
          approved wholesaler on MarketLink.
        </Text>
        <AppButton title="Approved" variant="accent" onPress={handleApprove} />
        <AppButton
          title="Cancel"
          variant="secondary"
          onPress={() => router.back()}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,.45)",
    justifyContent: "center",
    padding: spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.xxl,
    gap: spacing.lg,
  },
  icon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.categorySurface,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: typography.fontWeight.bold,
    textAlign: "center",
    color: colors.text,
  },
  text: {
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
});
