import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { FieldError } from "@/components/ui/FieldError";
import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

export default function RejectWholesalerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { businesses, rejectBusiness } = useAdmin();
  const business = businesses.find((b) => b.id === id || b.name === id);

  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!reason.trim()) {
      setError("Please enter a reason for rejection.");
      return;
    }
    if (business) {
      rejectBusiness(business.id, reason.trim());
    }
    router.replace("/admin/(tabs)/business");
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.card}>
        <View style={styles.icon}>
          <Ionicons
            name="folder-open-outline"
            size={40}
            color={colors.error}
          />
        </View>
        <Text style={styles.title}>Rejected Application ?</Text>
        <Text style={styles.text}>
          Provide a reason for rejecting this wholesaler application.
        </Text>
        <TextInput
          style={[styles.input, Boolean(error) && styles.inputError]}
          value={reason}
          onChangeText={(value) => {
            setReason(value);
            setError(null);
          }}
          placeholder="Enter the reason for rejection..."
          placeholderTextColor={colors.textLight}
          multiline
        />
        <FieldError message={error} />
        <View style={styles.actions}>
          <AppButton
            title="Cancel"
            variant="secondary"
            fullWidth={false}
            style={styles.button}
            onPress={() => router.back()}
          />
          <AppButton
            title="Reject Application"
            fullWidth={false}
            style={[styles.button, styles.rejectBtn]}
            onPress={submit}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,.45)",
    justifyContent: "center",
    padding: spacing.lg,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.xl,
    gap: spacing.md,
  },
  icon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.warningLight,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  text: { color: colors.textSecondary, textAlign: "center" },
  input: {
    width: "100%",
    minHeight: 110,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    textAlignVertical: "top",
    color: colors.text,
  },
  inputError: { borderColor: colors.error },
  actions: { width: "100%", flexDirection: "row", gap: spacing.sm },
  button: { flex: 1 },
  rejectBtn: { backgroundColor: colors.error },
});
