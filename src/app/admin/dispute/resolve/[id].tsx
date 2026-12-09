import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { BackButton } from "@/components/ui/BackButton";
import { useAdmin } from "@/store/AdminContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

const OUTCOMES = [
  "Refund Retailer",
  "Release Payment",
  "Other Resolution",
] as const;

/**
 * Admin Set Resolution Decision screen matching Figma Solved Dispute.
 */
export default function AdminResolveDisputeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { disputes, resolveDispute } = useAdmin();
  const dispute = disputes.find((item) => item.id === id) ?? disputes[0];

  const [outcome, setOutcome] = useState<string>(
    dispute?.resolutionOutcome || OUTCOMES[0],
  );
  const [notes, setNotes] = useState(dispute?.resolutionNotes || "");

  const handleConfirm = () => {
    if (dispute) {
      resolveDispute(dispute.id, outcome, notes);
    }
    router.replace("/admin/(tabs)/dispute");
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.topBand}>
        <BackButton label="Back" />
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.checkBadge}>
          <Ionicons name="checkmark" size={32} color={colors.white} />
        </View>

        <Text style={styles.title}>Set Resolution Decision</Text>
        <Text style={styles.subtitle}>
          Choose an outcome and add resolution note
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardHeading}>Resolution Outcome</Text>
          {OUTCOMES.map((option) => {
            const selected = outcome === option;
            return (
              <TouchableOpacity
                key={option}
                activeOpacity={0.8}
                style={styles.radioRow}
                onPress={() => setOutcome(option)}
              >
                <Ionicons
                  name={selected ? "radio-button-on" : "radio-button-off"}
                  size={20}
                  color={selected ? colors.primary : colors.textSecondary}
                />
                <Text style={styles.radioText}>{option}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardHeading}>Resolution Notes</Text>
          <TextInput
            style={styles.notesInput}
            multiline
            maxLength={300}
            value={notes}
            onChangeText={setNotes}
            placeholder="Add note about the resolution..."
            placeholderTextColor={colors.textLight}
          />
          <Text style={styles.charCount}>{notes.length}/300</Text>
        </View>

        <AppButton title="Confirm Resolution" onPress={handleConfirm} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  topBand: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "#bfdbfe",
  },
  container: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  checkBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: spacing.xs,
  },
  title: {
    fontSize: 21,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.white,
  },
  cardHeading: {
    fontSize: 14,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 4,
  },
  radioText: {
    fontSize: 14,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  notesInput: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    textAlignVertical: "top",
    color: colors.text,
    backgroundColor: colors.surface,
  },
  charCount: {
    fontSize: 11,
    color: colors.textLight,
    textAlign: "right",
  },
});
