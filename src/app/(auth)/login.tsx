import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  BackHandler,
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

import { CodeBoxInput } from "@/components/auth/CodeBoxInput";
import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { AppButton } from "@/components/ui/AppButton";
import { FieldError } from "@/components/ui/FieldError";
import { useAuth } from "@/context/AuthContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { resetToRoute } from "@/utils/navigation";
import { isValidPhone, isValidPin } from "@/utils/validators";

/**
 * Sign In / Welcome Back screen with back-lock and compact Wholesaler/Admin QA shortcuts.
 */
export default function LoginScreen() {
  const { user, setSession } = useAuth();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [pinError, setPinError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        "hardwareBackPress",
        () => router.canGoBack(),
      );

      return () => subscription.remove();
    }, []),
  );

  const handleLogin = async () => {
    let nextPhoneError: string | null = null;
    let nextPinError: string | null = null;

    if (!phone.trim()) {
      nextPhoneError = "Please enter your phone number.";
    } else if (!isValidPhone(phone)) {
      nextPhoneError = "Please enter a valid Nigerian phone number.";
    }

    if (!isValidPin(pin)) {
      nextPinError = "Please enter your 4-digit PIN.";
    }

    if (nextPhoneError || nextPinError) {
      setPhoneError(nextPhoneError);
      setPinError(nextPinError);
      return;
    }

    const targetRole = user?.role === "wholesaler" ? "wholesaler" : "retailer";

    await setSession("demo_token", {
      id: user?.id || `user_${Date.now()}`,
      name:
        user?.name ||
        (targetRole === "wholesaler" ? "Adebayo Ogunlesi" : "Retailer Demo"),
      phone: phone.trim(),
      email: user?.email,
      role: targetRole,
      isVerified: true,
      shopName: user?.shopName || "Ade Provision Store",
      shopType: user?.shopType,
      shopAddress: user?.shopAddress,
    });

    resetToRoute(
      targetRole === "wholesaler"
        ? "/(wholesaler)/(tabs)/home"
        : "/(retailer)/(tabs)/home",
    );
  };

  const handleQuickWholesalerLogin = async () => {
    await setSession("demo_token", {
      id: "user_wholesaler_demo",
      name: "Adebayo Ogunlesi",
      phone: "08034567890",
      email: "ade@provisionstores.ng",
      role: "wholesaler",
      isVerified: true,
      shopName: "Ade Provision Stores",
    });

    resetToRoute("/(wholesaler)/(tabs)/home");
  };

  const handleQuickAdminLogin = () => {
    resetToRoute("/admin/(tabs)");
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
          <OnboardingHeader showBack={false} />

          <Text style={styles.title}>Welcome Back!</Text>

          <Text style={styles.subtitle}>
            Sign in to continue managing your shop and orders
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={[styles.input, Boolean(phoneError) && styles.inputError]}
              placeholder="Enter Your Phone Number"
              placeholderTextColor={colors.textLight}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(value) => {
                setPhone(value);
                setPhoneError(null);
              }}
              maxLength={14}
            />
            <FieldError message={phoneError} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Pin</Text>
            <CodeBoxInput
              length={4}
              value={pin}
              onChangeText={(value) => {
                setPin(value);
                setPinError(null);
              }}
              masked
              spread
              hasError={Boolean(pinError)}
            />
            <FieldError message={pinError} />
          </View>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => router.push("/(auth)/reset-pin")}
          >
            <Text style={styles.forgotText}>Forgot Your Password?</Text>
          </TouchableOpacity>

          <View style={styles.bottomSection}>
            <View style={styles.quickAccessRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.quickRoleButton}
                onPress={() => void handleQuickWholesalerLogin()}
              >
                <Text style={styles.quickRoleText}>Sign in as Wholesaler</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.quickRoleButton, styles.quickAdminButton]}
                onPress={handleQuickAdminLogin}
              >
                <Text style={[styles.quickRoleText, styles.quickAdminText]}>
                  Sign in as Admin
                </Text>
              </TouchableOpacity>
            </View>

            <AppButton title="Log In" onPress={handleLogin} />

            <View style={styles.footer}>
              <Text style={styles.footerText}>New to MarketLink? </Text>
              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => router.push("/(auth)/onboarding")}
              >
                <Text style={styles.createAccountText}>Create Account</Text>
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
    gap: spacing.md,
    alignItems: "flex-start",
  },
  title: {
    fontSize: typography.fontSize.heading,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    letterSpacing: 1.6,
  },
  subtitle: {
    fontSize: typography.fontSize.body,
    color: colors.text,
    lineHeight: 22,
  },
  field: {
    width: "100%",
    gap: spacing.sm,
    marginTop: spacing.xs,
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
  forgotText: {
    color: colors.primary,
    fontSize: typography.fontSize.body,
    marginTop: spacing.xs,
  },
  bottomSection: {
    width: "100%",
    marginTop: "auto",
    paddingTop: spacing.lg,
    gap: spacing.lg,
    alignItems: "center",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    color: colors.text,
    fontSize: typography.fontSize.body,
  },
  createAccountText: {
    color: colors.primary,
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
  },
  quickAccessRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "stretch",
    gap: spacing.sm,
  },
  quickRoleButton: {
    flex: 1,
    minHeight: 46,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  quickRoleText: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
    textAlign: "center",
  },
  quickAdminButton: {
    borderColor: colors.accent,
    backgroundColor: "#fef3c7",
  },
  quickAdminText: {
    color: "#b45309",
  },
});
