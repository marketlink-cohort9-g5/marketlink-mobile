import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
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
import { doPinsMatch, isValidPhone, isValidPin } from "@/utils/validators";

interface CreateAccountErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  pin?: string;
  confirmPin?: string;
  terms?: string;
}

/**
 * Registration Step 1 screen matching Figma Create Account frame.
 */
export default function CreateAccountScreen() {
  const { accountType } = useLocalSearchParams<{ accountType?: string }>();
  const role = accountType === "wholesaler" ? "wholesaler" : "retailer";
  const totalSteps = role === "wholesaler" ? 4 : 3;
  const roleLabel = role === "wholesaler" ? "Wholesaler" : "Retailer";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [errors, setErrors] = useState<CreateAccountErrors>({});

  const clearFieldError = (field: keyof CreateAccountErrors) => {
    setErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev,
    );
  };

  const handleCreateAccount = () => {
    const emailTrimmed = email.trim();
    const nextErrors: CreateAccountErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!isValidPhone(phone)) {
      nextErrors.phone = "Please enter a valid Nigerian phone number.";
    }

    if (!isValidPin(pin)) {
      nextErrors.pin = "Your PIN must contain exactly 4 digits.";
    }

    if (!confirmPin) {
      nextErrors.confirmPin = "Please re-enter your 4-digit PIN.";
    } else if (!doPinsMatch(pin, confirmPin)) {
      nextErrors.confirmPin = "Your PINs do not match.";
    }

    if (!agreedToTerms) {
      nextErrors.terms =
        "Please agree to the Terms and Privacy Policy to continue.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    router.push({
      pathname: "/(auth)/verify-method",
      params: {
        accountType: role,
        fullName: fullName.trim(),
        email: emailTrimmed,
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
            step={1}
            totalSteps={totalSteps}
          />

          <Text style={styles.heading}>Create Your Account</Text>

          <Text style={styles.subtitle}>
            {role === "wholesaler"
              ? "Join Marketlink to connect with retailers and grow your wholesale business."
              : "Join MarketLink to connect with trusted wholesalers and retailers."}
          </Text>

          <Text style={styles.accountType}>Account type: {roleLabel}</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={[styles.input, Boolean(errors.fullName) && styles.inputError]}
              placeholder="Enter Your Name"
              placeholderTextColor={colors.textLight}
              value={fullName}
              onChangeText={(value) => {
                setFullName(value);
                clearFieldError("fullName");
              }}
              autoCapitalize="words"
            />
            <FieldError message={errors.fullName} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, Boolean(errors.email) && styles.inputError]}
              placeholder="Enter Your Email Address"
              placeholderTextColor={colors.textLight}
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                clearFieldError("email");
              }}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <FieldError message={errors.email} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={[styles.input, Boolean(errors.phone) && styles.inputError]}
              placeholder="Enter Your Phone Number"
              placeholderTextColor={colors.textLight}
              value={phone}
              onChangeText={(value) => {
                setPhone(value);
                clearFieldError("phone");
              }}
              keyboardType="phone-pad"
              maxLength={14}
            />
            <FieldError message={errors.phone} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Create a Pin</Text>
            <View
              style={[
                styles.pinInputContainer,
                Boolean(errors.pin) && styles.inputError,
              ]}
            >
              <TextInput
                style={styles.pinInput}
                placeholder="Enter Your 4-digit Pin"
                placeholderTextColor={colors.textLight}
                value={pin}
                onChangeText={(value) => {
                  setPin(value.replace(/\D/g, "").slice(0, 4));
                  clearFieldError("pin");
                  clearFieldError("confirmPin");
                }}
                keyboardType="number-pad"
                secureTextEntry={!showPin}
                maxLength={4}
              />
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setShowPin((prev) => !prev)}
                hitSlop={8}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showPin ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={showPin ? colors.primary : colors.textLight}
                />
              </TouchableOpacity>
            </View>
            <FieldError message={errors.pin} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Confirm Your Pin</Text>
            <View
              style={[
                styles.pinInputContainer,
                Boolean(errors.confirmPin) && styles.inputError,
              ]}
            >
              <TextInput
                style={styles.pinInput}
                placeholder="Re-enter Your 4-digit Pin"
                placeholderTextColor={colors.textLight}
                value={confirmPin}
                onChangeText={(value) => {
                  setConfirmPin(value.replace(/\D/g, "").slice(0, 4));
                  clearFieldError("confirmPin");
                }}
                keyboardType="number-pad"
                secureTextEntry={!showConfirmPin}
                maxLength={4}
              />
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setShowConfirmPin((prev) => !prev)}
                hitSlop={8}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showConfirmPin ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color={showConfirmPin ? colors.primary : colors.textLight}
                />
              </TouchableOpacity>
            </View>
            <FieldError message={errors.confirmPin} />
          </View>

          <View style={styles.termsBlock}>
            <TouchableOpacity
              activeOpacity={0.75}
              style={styles.termsRow}
              onPress={() => {
                setAgreedToTerms((prev) => !prev);
                clearFieldError("terms");
              }}
            >
              <View
                style={[
                  styles.checkbox,
                  agreedToTerms && styles.checkboxChecked,
                  Boolean(errors.terms) && !agreedToTerms && styles.checkboxError,
                ]}
              >
                {agreedToTerms && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.termsText}>
                I agree to the Terms and Privacy Policy
              </Text>
            </TouchableOpacity>
            <FieldError message={errors.terms} />
          </View>

          <AppButton
            title="Create Account"
            variant="outline"
            onPress={handleCreateAccount}
          />

          <View style={styles.loginFooter}>
            <Text style={styles.loginFooterText}>Already have an account? </Text>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => resetToRoute("/(auth)/login")}
            >
              <Text style={styles.loginFooterLink}>Log In</Text>
            </TouchableOpacity>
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
  heading: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.regular,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  accountType: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  field: {
    width: "100%",
    gap: spacing.sm,
  },
  label: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.semiBold,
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
  pinInputContainer: {
    width: "100%",
    height: 52,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
  },
  inputError: {
    borderColor: colors.error,
  },
  pinInput: {
    flex: 1,
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  eyeButton: {
    paddingLeft: spacing.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  termsBlock: {
    width: "100%",
    gap: spacing.xs,
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.textLight,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxError: {
    borderColor: colors.error,
  },
  checkmark: {
    color: colors.white,
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
  },
  termsText: {
    fontSize: typography.fontSize.caption,
    color: colors.textSecondary,
  },
  loginFooter: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: spacing.sm,
  },
  loginFooterText: {
    fontSize: typography.fontSize.body,
    color: colors.text,
  },
  loginFooterLink: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
});
