import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { CodeBoxInput } from "@/components/auth/CodeBoxInput";
import { AppButton } from "@/components/ui/AppButton";
import { SupportFooter } from "@/components/auth/SupportFooter";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function AdminVerifyOtpScreen() {
  const { method } = useLocalSearchParams<{ method?: "email" | "phone" }>();
  const [code, setCode] = useState("");

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <OnboardingHeader step={3} totalSteps={3} />
        <Text style={styles.title}>Enter Your Verification Code</Text>
        <Text style={styles.subtitle}>We sent a 6-digit code to your selected {method === "phone" ? "phone number" : "email address"}.</Text>
        <CodeBoxInput length={6} value={code} onChangeText={setCode} />
        <AppButton title="Verify & Continue" disabled={code.length !== 6} onPress={() => router.replace("/(admin)/verify-success")} />
        <SupportFooter />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  container: { width: "100%", maxWidth: 440, alignSelf: "center", flexGrow: 1, padding: spacing.xl, gap: spacing.lg },
  title: { fontSize: 28, fontWeight: typography.fontWeight.bold },
  subtitle: { color: colors.textSecondary },
});
