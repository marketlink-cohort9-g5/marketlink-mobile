import { UserRole } from "@/types";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../src/context/AuthContext";
import { colors } from "../../src/theme/colors";

export default function OTPSuccessScreen() {
  // Access the setSession function from the AuthContext
  const { setSession } = useAuth();

  const router = useRouter();

  const params = useLocalSearchParams<{
    role?: string;
    fullName?: string;
    email?: string;
    phone?: string;
  }>();

  const handleContinue = async () => {
    if (!params.fullName || !params.phone || !params.role) {
      Alert.alert(
        "Missing Registration Details",
        "Please go back and complete your registration.",
      );
      return;
    }

    // Create a user object based on the provided parameters
    const user = {
      id: `user_${Date.now()}`,
      name: params.fullName,
      phone: params.phone,
      email: params.email || undefined,
      role: params.role as UserRole,
      isVerified: true,
    };

    try {
      await setSession("demo_token", user);

      router.push({
        pathname: "/(auth)/shop-setup" as any,
        params: {
          role: params.role,
          fullName: params.fullName,
          email: params.email,
          phone: params.phone,
        },
      });
    } catch {
      Alert.alert("Error", "Could not save your account session.");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.successIcon}>
          <Text style={styles.checkmark}>✓</Text>
        </View>

        <Text style={styles.heading}>Phone Number Verified!</Text>

        <Text style={styles.description}>
          Your phone number has been successfully verified. Let's continue
          setting up your shop.
        </Text>

        <Pressable style={styles.button} onPress={handleContinue}>
          <Text style={styles.buttonText}>Continue to Shop</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingTop: 24,
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
    gap: 24,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  checkmark: {
    color: colors.white,
    fontSize: 60,
    fontWeight: "700",
  },
  heading: {
    fontSize: 32,
    lineHeight: 32,
    letterSpacing: 1.6,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textSecondary,
    textAlign: "center",
  },
  button: {
    width: "100%",
    maxWidth: 345,
    height: 52,
    paddingHorizontal: 24,
    backgroundColor: colors.accent,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "700",
  },
});
