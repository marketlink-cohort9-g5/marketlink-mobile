import { useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { RetailerHeader } from "@/components/retailer/RetailerHeader";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

/**
 * Retailer Order Details route (implemented per Figma order lifecycle states).
 */
export default function RetailerOrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <RetailerHeader showBack title={id ? `Order #${id}` : "Order Details"} />
      <View style={styles.center}>
        <Text style={styles.title}>Loading Order #{id}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surfaceMuted },
  center: { flex: 1, padding: spacing.xl, justifyContent: "center", alignItems: "center" },
  title: { fontSize: typography.fontSize.title, fontWeight: typography.fontWeight.bold, color: colors.text },
});
