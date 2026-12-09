import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CodeBoxInput } from "@/components/auth/CodeBoxInput";
import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { SupportFooter } from "@/components/auth/SupportFooter";
import { AppButton } from "@/components/ui/AppButton";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function AdminVerifyOtpScreen() {
  const { method } = useLocalSearchParams<{ method?: "email" | "phone" }>();
  const [code, setCode] = useState("");
  const [resentNote, setResentNote] = useState(false);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <OnboardingHeader step={3} totalSteps={3} />
        <Text style={styles.title}>Enter Your Verification Code</Text>
        <Text style={styles.subtitle}>
          We&apos;ve sent a 6-digit code to your selected{" "}
          {method === "phone" ? "phone number" : "email address"}. Enter the
          code below to verify your account.
        </Text>

        <CodeBoxInput length={6} value={code} onChangeText={setCode} />

        <View style={styles.resendRow}>
          <Text style={styles.resendMuted}>Didn&apos;t receive? </Text>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => setResentNote(true)}
          >
            <Text style={styles.resendLink}>Resend code</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.tinyDemoPill}
            onPress={() => setCode("540155")}
          >
            <Text style={styles.tinyDemoText}>Demo 540155</Text>
          </TouchableOpacity>
        </View>

        {resentNote ? (
          <Text style={styles.resentConfirm}>
            A fresh verification code has been sent.
          </Text>
        ) : null}

        <AppButton
          title="Verify & Continue"
          disabled={code.length !== 6}
          onPress={() => router.replace("/admin/verify-success")}
        />
        <SupportFooter />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  container: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    flexGrow: 1,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  title: {
    fontSize: 28,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subtitle: { color: colors.textSecondary, lineHeight: 20 },
  resendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  resendMuted: { fontSize: typography.fontSize.caption, color: colors.textSecondary },
  resendLink: {
    fontSize: typography.fontSize.caption,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  tinyDemoPill: {
    marginLeft: spacing.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#bfdbfe",
    backgroundColor: colors.primaryLight,
  },
  tinyDemoText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.primary,
  },
  resentConfirm: {
    textAlign: "center",
    fontSize: 12,
    color: colors.primary,
  },
});
