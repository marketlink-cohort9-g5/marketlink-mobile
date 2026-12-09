import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { FieldError } from "@/components/ui/FieldError";
import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function AdminLoginScreen() {
  const { signInAdmin } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const login = () => {
    const nextEmailError = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : "Please enter a valid email address.";
    const nextPasswordError = password ? null : "Please enter your password.";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (!nextEmailError && !nextPasswordError) {
      signInAdmin(email);
      router.replace("/admin/(tabs)");
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Image source={require("../../../assets/images/marketlink/logo.png")} style={styles.logo} resizeMode="contain" />
            <View style={styles.avatar}><Ionicons name="person" size={40} color={colors.white} /></View>
            <Text style={styles.title}>Admin Login</Text>

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <View style={[styles.inputRow, emailError && styles.inputError]}>
                <Ionicons name="mail-outline" size={22} color={colors.textLight} />
                <TextInput style={styles.input} value={email} onChangeText={(value) => { setEmail(value); setEmailError(null); }} placeholder="Email" autoCapitalize="none" keyboardType="email-address" />
              </View>
              <FieldError message={emailError} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View style={[styles.inputRow, passwordError && styles.inputError]}>
                <Ionicons name="lock-closed-outline" size={22} color={colors.textLight} />
                <TextInput style={styles.input} value={password} onChangeText={(value) => { setPassword(value); setPasswordError(null); }} placeholder="Password" secureTextEntry={!showPassword} />
                <Pressable accessibilityRole="button" onPress={() => setShowPassword((visible) => !visible)}>
                  <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={22} color={colors.textSecondary} />
                </Pressable>
              </View>
              <FieldError message={passwordError} />
            </View>

            <Pressable style={styles.forgot} onPress={() => router.push("/(auth)/reset-pin")}><Text style={styles.forgotText}>Forgot Password</Text></Pressable>
            <AppButton title="Login" onPress={login} />

            <View style={styles.footer}>
              <Text>Don&apos;t have an account yet? </Text>
              <Pressable onPress={() => router.push("/admin/create-account")}><Text style={styles.signUp}>Sign up here</Text></Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: "center", padding: spacing.lg },
  card: { width: "100%", maxWidth: 440, alignSelf: "center", backgroundColor: colors.white, borderRadius: 16, padding: spacing.xl, alignItems: "center", gap: spacing.lg },
  logo: { width: 260, height: 70 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 32, fontWeight: typography.fontWeight.bold, color: colors.text },
  field: { width: "100%", gap: spacing.sm },
  label: { fontWeight: typography.fontWeight.bold, color: colors.text },
  inputRow: { height: 52, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.textSecondary, borderRadius: 8, paddingHorizontal: spacing.md, gap: spacing.sm },
  inputError: { borderColor: colors.error },
  input: { flex: 1, color: colors.text },
  forgot: { alignSelf: "flex-end", marginTop: -spacing.sm },
  forgotText: { textDecorationLine: "underline", fontWeight: typography.fontWeight.semiBold },
  footer: { flexDirection: "row", alignItems: "center" },
  signUp: { textDecorationLine: "underline", fontWeight: typography.fontWeight.bold, color: colors.primary },
});
