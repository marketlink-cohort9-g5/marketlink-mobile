import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function AdminVerifySuccessScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.card}>
        <View style={styles.icon}>
          <Ionicons name="checkmark" size={48} color={colors.white} />
        </View>
        <Text style={styles.title}>Phone Number Verified!</Text>
        <Text style={styles.subtitle}>
          Your phone number has been successfully verified.
        </Text>
        <AppButton
          title="Go to Dashboard"
          variant="accent"
          onPress={() => router.replace("/admin/(tabs)")}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    justifyContent: "center",
    padding: spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    alignItems: "center",
    gap: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.xxl,
  },
  icon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: typography.fontWeight.bold,
    textAlign: "center",
    color: colors.text,
  },
  subtitle: {
    color: colors.textSecondary,
    textAlign: "center",
  },
});
