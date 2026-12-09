import {
  Ionicons,
  type IoniconsIconName,
} from "@react-native-vector-icons/ionicons/static";
import { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import {
  registerAlertListener,
  type AppAlertButton,
  type AppAlertRequest,
} from "@/utils/appAlert";

type AlertVisualTone = "error" | "success" | "info";

function resolveTone(request: AppAlertRequest): {
  tone: AlertVisualTone;
  icon: IoniconsIconName;
} {
  const hasDestructive = request.buttons?.some(
    (btn) => btn.style === "destructive",
  );
  const titleText = request.title.toLowerCase();

  if (
    hasDestructive ||
    /unavailable|error|failed|denied|reject|invalid|cannot|remove|missing|limit|exit|log out/.test(
      titleText,
    )
  ) {
    if (titleText.includes("log out") || titleText.includes("exit")) {
      return { tone: "error", icon: "log-out-outline" };
    }
    return { tone: "error", icon: "alert-circle-outline" };
  }

  if (
    /added|saved|verified|ready|sent|copied|approved|updated|published|success|complete/.test(
      titleText,
    )
  ) {
    return { tone: "success", icon: "checkmark-circle-outline" };
  }

  if (titleText.includes("notification")) {
    return { tone: "info", icon: "notifications-outline" };
  }

  return { tone: "info", icon: "information-circle-outline" };
}

/**
 * Root card popup overlay that renders all AppAlert.alert calls across web and mobile.
 */
export function AppAlertHost() {
  const [queue, setQueue] = useState<AppAlertRequest[]>([]);

  useEffect(() => {
    registerAlertListener((request) => {
      setQueue((prev) => [...prev, request]);
    });
    return () => registerAlertListener(null);
  }, []);

  const current = queue[0] ?? null;

  const buttons = useMemo<AppAlertButton[]>(() => {
    if (!current) return [];
    if (current.buttons && current.buttons.length > 0) {
      return current.buttons;
    }
    return [{ text: "OK", style: "default" }];
  }, [current]);

  if (!current) {
    return null;
  }

  const { tone, icon } = resolveTone(current);

  const dismiss = (callback?: () => void) => {
    setQueue((prev) => prev.slice(1));
    callback?.();
  };

  const cancelButton = buttons.find((btn) => btn.style === "cancel");
  const canDismissOnBackdrop =
    buttons.length <= 1 || Boolean(cancelButton);

  const handleBackdropDismiss = () => {
    if (!canDismissOnBackdrop) return;
    dismiss(cancelButton?.onPress);
  };

  const badgeColors =
    tone === "error"
      ? { bg: colors.warningLight, fg: colors.error }
      : { bg: colors.primaryLight, fg: colors.primary };

  const isHorizontalRow = buttons.length === 2;

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => dismiss(cancelButton?.onPress)}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleBackdropDismiss}
          accessibilityRole="button"
          accessibilityLabel="Close dialog"
        />

        <View style={styles.card}>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.closeButton}
            onPress={() => dismiss(cancelButton?.onPress)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={18} color={colors.textSecondary} />
          </TouchableOpacity>

          <View
            style={[styles.iconBadge, { backgroundColor: badgeColors.bg }]}
          >
            <Ionicons name={icon} size={28} color={badgeColors.fg} />
          </View>

          <Text style={styles.title}>{current.title}</Text>

          {current.message ? (
            <Text style={styles.message}>{current.message}</Text>
          ) : null}

          <View
            style={[
              styles.actionsContainer,
              isHorizontalRow && styles.actionsRow,
            ]}
          >
            {buttons.map((button, index) => {
              const isCancel = button.style === "cancel";
              const isDestructive = button.style === "destructive";
              return (
                <TouchableOpacity
                  key={`${button.text ?? "btn"}-${index}`}
                  activeOpacity={0.82}
                  style={[
                    styles.actionButton,
                    isHorizontalRow && styles.actionButtonHalf,
                    isCancel
                      ? styles.cancelButton
                      : isDestructive
                        ? styles.destructiveButton
                        : styles.primaryButton,
                  ]}
                  onPress={() => dismiss(button.onPress)}
                >
                  <Text
                    style={[
                      styles.actionText,
                      isCancel && styles.cancelActionText,
                    ]}
                  >
                    {button.text || "OK"}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.48)",
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: colors.white,
    borderRadius: 18,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    alignItems: "center",
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 10,
  },
  closeButton: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadge: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xs,
  },
  title: {
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    textAlign: "center",
  },
  message: {
    fontSize: typography.fontSize.body,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 21,
  },
  actionsContainer: {
    width: "100%",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  actionsRow: {
    flexDirection: "row",
  },
  actionButton: {
    width: "100%",
    minHeight: 46,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actionButtonHalf: {
    flex: 1,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  destructiveButton: {
    backgroundColor: colors.error,
  },
  cancelButton: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionText: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.bold,
    color: colors.white,
    textAlign: "center",
  },
  cancelActionText: {
    color: colors.text,
  },
});
