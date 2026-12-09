import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { AppButton } from "@/components/ui/AppButton";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function AdminVerifyMethodScreen() {
  const [method, setMethod] = useState<"email" | "phone">("email");

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <OnboardingHeader step={2} totalSteps={3} />
        <Text style={styles.title}>Verify Your Account</Text>
        <Text style={styles.subtitle}>Choose how you would like to receive your verification code.</Text>

        {(["email", "phone"] as const).map((option) => (
          <Pressable key={option} accessibilityRole="radio" accessibilityState={{ selected: method === option }} style={[styles.option, method === option && styles.optionSelected]} onPress={() => setMethod(option)}>
            <Ionicons name={method === option ? "radio-button-on" : "radio-button-off"} size={22} color={colors.primary} />
            <View>
              <Text style={styles.optionTitle}>Verify with {option === "email" ? "Email" : "Phone"}</Text>
              <Text style={styles.optionText}>{option === "email" ? "Receive a verification code by email" : "Receive a verification code by SMS"}</Text>
            </View>
          </Pressable>
        ))}

        <View style={styles.action}><AppButton title="Continue" onPress={() => router.push({ pathname: "/admin/verify-otp", params: { method } })} /></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  container: { flexGrow: 1, width: "100%", maxWidth: 440, alignSelf: "center", padding: spacing.xl, gap: spacing.lg },
  title: { fontSize: 28, fontWeight: typography.fontWeight.bold },
  subtitle: { color: colors.textSecondary },
  option: { minHeight: 78, flexDirection: "row", alignItems: "center", gap: spacing.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md },
  optionSelected: { borderColor: colors.primary, backgroundColor: colors.categorySurface },
  optionTitle: { fontWeight: typography.fontWeight.bold },
  optionText: { color: colors.textSecondary, fontSize: 12 },
  action: { marginTop: "auto", paddingTop: spacing.xl },
});
