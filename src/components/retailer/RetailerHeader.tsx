import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useRetailer } from "@/context/RetailerContext";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { AppAlert } from "@/utils/appAlert";

interface RetailerHeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  rightBadgeText?: string;
  onBackPress?: () => void;
}

/**
 * Shared Figma top bar for Retailer tab screens (MarketLink logo + bell) and detail screens (Back + title).
 */
export function RetailerHeader({
  title,
  subtitle,
  showBack = false,
  rightBadgeText,
  onBackPress,
}: RetailerHeaderProps) {
  const { orders } = useRetailer();
  const activeOrdersCount = orders.filter(
    (order) => order.stage !== "picked_up",
  ).length;

  const handleNotifications = () => {
    AppAlert.alert(
      "Retailer Notifications",
      activeOrdersCount > 0
        ? `You have ${activeOrdersCount} active order updates across Jakande Market Hub.`
        : "All caught up! No new notifications.",
    );
  };

  if (showBack) {
    return (
      <View style={styles.subBar}>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onBackPress ?? (() => router.back())}
          style={styles.backBtn}
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={18} color={colors.text} />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>

        <View style={styles.subCenter}>
          {title ? (
            <Text style={styles.subTitle} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
          {subtitle ? (
            <Text style={styles.subSubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {rightBadgeText ? (
          <View style={styles.rightPill}>
            <Text style={styles.rightPillText}>{rightBadgeText}</Text>
          </View>
        ) : (
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.bellButton}
            onPress={handleNotifications}
            accessibilityLabel="Notifications"
          >
            <Ionicons
              name="notifications-outline"
              size={19}
              color={colors.text}
            />
            {activeOrdersCount > 0 ? <View style={styles.bellDot} /> : null}
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={styles.brandBar}>
      <Image
        source={require("../../../assets/images/marketlink/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.bellButton}
        onPress={handleNotifications}
        accessibilityLabel="Notifications"
      >
        <Ionicons name="notifications-outline" size={20} color={colors.text} />
        {activeOrdersCount > 0 ? <View style={styles.bellDot} /> : null}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  brandBar: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logo: {
    width: 128,
    height: 36,
  },
  subBar: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minWidth: 64,
    paddingVertical: 4,
  },
  backText: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.semiBold,
    color: colors.text,
  },
  subCenter: {
    flex: 1,
    alignItems: "center",
  },
  subTitle: {
    fontSize: typography.fontSize.subtitle,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
  },
  subSubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  rightPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: "#bfdbfe",
  },
  rightPillText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary,
  },
  bellButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  bellDot: {
    position: "absolute",
    top: 7,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.accent,
  },
});
