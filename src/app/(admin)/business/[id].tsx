import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BackButton } from "@/components/ui/BackButton";
import { AppButton } from "@/components/ui/AppButton";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function WholesalerVerificationDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <BackButton label="Business Details" />
        <View style={styles.profile}>
          <View style={styles.avatar}><Ionicons name="person" size={30} color={colors.white} /></View>
          <View>
            <Text style={styles.name}>{id || "Mama Gold Limited"}</Text>
            <Text style={styles.meta}>Business ID: MLW-20261208</Text>
          </View>
        </View>

        <View style={styles.grid}>
          {["Store Photograph", "Owner's ID", "Phone Verification", "CAC Document"].map((item, index) => (
            <View style={styles.card} key={item}>
              <View style={styles.preview}><Ionicons name={index < 2 ? "image-outline" : "document-text-outline"} size={30} color={colors.primary} /></View>
              <Text style={styles.cardTitle}>{item}</Text>
              <Text style={styles.status}>{index === 2 ? "Verified" : "Document uploaded"}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <AppButton title="Reject" variant="outlineAccent" fullWidth={false} style={styles.actionButton} onPress={() => router.push({ pathname: "/(admin)/business/[id]/reject", params: { id: id || "Mama Gold Limited" } })} />
          <AppButton title="Request Correction" variant="secondary" fullWidth={false} style={styles.actionButton} onPress={() => router.push({ pathname: "/(admin)/business/[id]/request-correction", params: { id: id || "Mama Gold Limited" } })} />
          <AppButton title="Approve" fullWidth={false} style={styles.actionButton} onPress={() => router.push({ pathname: "/(admin)/business/[id]/approve", params: { id: id || "Mama Gold Limited" } })} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  container: { width: "100%", maxWidth: 500, alignSelf: "center", padding: spacing.lg, gap: spacing.lg },
  profile: { flexDirection: "row", alignItems: "center", gap: spacing.md, backgroundColor: colors.white, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: spacing.md },
  avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.textLight, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 18, fontWeight: typography.fontWeight.bold },
  meta: { color: colors.textSecondary, fontSize: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  card: { width: "48%", minHeight: 150, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 10, alignItems: "center", justifyContent: "center", padding: spacing.sm },
  preview: { width: 64, height: 64, borderRadius: 8, backgroundColor: colors.categorySurface, alignItems: "center", justifyContent: "center", marginBottom: spacing.sm },
  cardTitle: { fontSize: 12, fontWeight: typography.fontWeight.bold, textAlign: "center" },
  status: { color: colors.textSecondary, fontSize: 10, textAlign: "center" },
  actions: { flexDirection: "row", gap: spacing.sm },
  actionButton: { flex: 1, paddingHorizontal: spacing.sm },
});
