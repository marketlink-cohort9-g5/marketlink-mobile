import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CodeBoxInput } from "@/components/auth/CodeBoxInput";
import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { AppButton } from "@/components/ui/AppButton";
import { FieldError } from "@/components/ui/FieldError";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { doPinsMatch, isValidPin } from "@/utils/validators";

/**
 * New PIN entry screen matching Figma Choose a New Password frame.
 */
export default function ResetPinNewScreen() {
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [newPinError, setNewPinError] = useState<string | null>(null);
  const [confirmPinError, setConfirmPinError] = useState<string | null>(null);

  const handleSavePassword = () => {
    let nextNewPinError: string | null = null;
    let nextConfirmPinError: string | null = null;

    if (!newPin) {
      nextNewPinError = "Please enter your new PIN.";
    } else if (!isValidPin(newPin)) {
      nextNewPinError = "Your PIN must contain exactly 4 digits.";
    }

    if (!confirmPin) {
      nextConfirmPinError = "Please confirm your new PIN.";
    } else if (!doPinsMatch(newPin, confirmPin)) {
      nextConfirmPinError = "Your PINs do not match.";
    }

    if (nextNewPinError || nextConfirmPinError) {
      setNewPinError(nextNewPinError);
      setConfirmPinError(nextConfirmPinError);
      return;
    }

    setNewPinError(null);
    setConfirmPinError(null);

    if (Platform.OS === "web") {
      router.replace("/(auth)/login");
      return;
    }

    Alert.alert(
      "PIN Ready",
      "Your new PIN has been saved. You can now return to Login.",
      [
        {
          text: "Continue",
          onPress: () => router.replace("/(auth)/login"),
        },
      ],
    );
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
          <OnboardingHeader showBack logoHeight={115} />

          <Text style={styles.title}>Choose a new pin</Text>

          <View style={styles.field}>
            <Text style={styles.label}>New Pin</Text>
            <CodeBoxInput
              length={4}
              value={newPin}
              onChangeText={(value) => {
                setNewPin(value);
                setNewPinError(null);
                setConfirmPinError(null);
              }}
              hasError={Boolean(newPinError)}
            />
            <FieldError message={newPinError} />
            <Text style={styles.helperText}>4 characters</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Confirm new pin</Text>
            <CodeBoxInput
              length={4}
              value={confirmPin}
              onChangeText={(value) => {
                setConfirmPin(value);
                setConfirmPinError(null);
              }}
              hasError={Boolean(confirmPinError)}
            />
            <FieldError message={confirmPinError} />
          </View>

          <View style={styles.bottomSection}>
            <AppButton title="Save Password" onPress={handleSavePassword} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.primaryLight,
  },
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    backgroundColor: colors.primaryLight,
  },
  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.xl,
    gap: spacing.xl,
    alignItems: "flex-start",
  },
  title: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  field: {
    width: "100%",
    gap: spacing.lg,
  },
  label: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  helperText: {
    fontSize: typography.fontSize.body,
    color: colors.textLight,
  },
  bottomSection: {
    width: "100%",
    marginTop: "auto",
    paddingTop: spacing.xl,
  },
});
