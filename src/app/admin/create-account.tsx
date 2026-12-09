import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CheckboxRow } from "@/components/ui/CheckboxRow";
import { AppButton } from "@/components/ui/AppButton";
import { OnboardingHeader } from "@/components/auth/OnboardingHeader";
import { FieldError } from "@/components/ui/FieldError";
import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { doPinsMatch, isValidPhone, isValidPin } from "@/utils/validators";

export default function AdminCreateAccountScreen() {
  const { registerAdmin } = useAdmin();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const continueToVerification = () => {
    if (!fullName.trim()) { setError("Please enter your full name."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Please enter a valid email address."); return; }
    if (!isValidPhone(phone)) { setError("Please enter a valid Nigerian phone number."); return; }
    if (!isValidPin(pin)) { setError("Please enter a 4-digit PIN."); return; }
    if (!doPinsMatch(pin, confirmPin)) { setError("PINs do not match."); return; }
    if (!terms) { setError("Please accept the Terms and Privacy Policy."); return; }
    registerAdmin({ name: fullName, email, phone });
    router.push("/admin/verify-method");
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <OnboardingHeader step={1} totalSteps={3} />
        <Text style={styles.title}>Create Your Account</Text>
        <Text style={styles.subtitle}>Join MarketLink to manage all Marketplace operations in one place.</Text>

        <Text style={styles.label}>Account Type: Admin</Text>
        <Text style={styles.label}>Full Name</Text>
        <TextInput style={styles.input} value={fullName} onChangeText={setFullName} placeholder="Enter Your Name" />
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Enter Your Email Address" autoCapitalize="none" keyboardType="email-address" />
        <Text style={styles.label}>Phone Number</Text>
        <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="Enter Your Phone Number" keyboardType="phone-pad" />
        <Text style={styles.label}>Create a PIN</Text>
        <TextInput style={styles.input} value={pin} onChangeText={setPin} placeholder="Enter Your 4-Digit PIN" secureTextEntry maxLength={4} keyboardType="number-pad" />
        <Text style={styles.label}>Confirm PIN</Text>
        <TextInput style={styles.input} value={confirmPin} onChangeText={setConfirmPin} placeholder="Re-enter Your 4-Digit PIN" secureTextEntry maxLength={4} keyboardType="number-pad" />
        <CheckboxRow label="I agree to the Terms & Privacy Policy" checked={terms} onToggle={() => setTerms((checked) => !checked)} />
        <FieldError message={error} />
        <AppButton title="Create Account" onPress={continueToVerification} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  container: { width: "100%", maxWidth: 440, alignSelf: "center", padding: spacing.xl, gap: spacing.sm },
  title: { fontSize: 28, fontWeight: typography.fontWeight.bold, marginTop: spacing.md },
  subtitle: { color: colors.textSecondary, marginBottom: spacing.sm },
  label: { color: colors.text, fontWeight: typography.fontWeight.semiBold, marginTop: spacing.sm },
  input: { height: 52, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: colors.white, paddingHorizontal: spacing.md },
});
