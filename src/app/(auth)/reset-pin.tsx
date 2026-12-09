import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { AppButton } from "@/components/ui/AppButton";
import { FieldError } from "@/components/ui/FieldError";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { resetToRoute } from "@/utils/navigation";
import { isValidPhone } from "@/utils/validators";

/**
 * Reset PIN phone entry screen matching Figma Reset Password frame.
 */
export default function ResetPinScreen() {
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const handleSendCode = () => {
    if (!phone.trim()) {
      setPhoneError("Please enter your phone number.");
      return;
    }

    if (!isValidPhone(phone)) {
      setPhoneError("Please enter a valid Nigerian phone number.");
      return;
    }

    setPhoneError(null);
    router.push({
      pathname: "/(auth)/reset-pin-otp",
      params: {
        phone: phone.trim(),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <OnboardingHeader
            showBack
            backLabel="Back to log in"
            onBackPress={() => resetToRoute("/(auth)/login")}
          />

          <Text style={styles.title}>Reset Your Pin</Text>

          <Text style={styles.subtitle}>
            Enter the Phone number you signed up with. We will send you a code
            to reset your pin
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={[styles.input, Boolean(phoneError) && styles.inputError]}
              placeholder="Enter Your Phone Number"
              placeholderTextColor={colors.textLight}
              value={phone}
              onChangeText={(value) => {
                setPhone(value);
                setPhoneError(null);
              }}
              keyboardType="phone-pad"
              autoCapitalize="none"
              maxLength={14}
            />
            <FieldError message={phoneError} />
          </View>

          <Text style={styles.infoText}>
            If an account exists for this number, the code will arrive in a few
            minutes.
          </Text>

          <View style={styles.bottomSection}>
            <AppButton title="Send Reset Code" onPress={handleSendCode} />

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Remembered it? </Text>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => resetToRoute("/(auth)/login")}
              >
                <Text style={styles.loginLink}>Log In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.xl,
    gap: spacing.lg,
    alignItems: "flex-start",
  },
  title: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.fontSize.body,
    lineHeight: 22,
    color: colors.text,
  },
  field: {
    width: "100%",
    gap: spacing.sm,
  },
  label: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  input: {
    width: "100%",
    height: 52,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  inputError: {
    borderColor: colors.error,
  },
  infoText: {
    fontSize: typography.fontSize.body,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  bottomSection: {
    width: "100%",
    marginTop: "auto",
    paddingTop: spacing.xxl,
    gap: spacing.lg,
    alignItems: "center",
  },
  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  loginText: {
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  loginLink: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
});
