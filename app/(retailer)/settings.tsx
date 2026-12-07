import { useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { colors } from "../../src/theme/colors";

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [orderUpdates, setOrderUpdates] = useState(true);
  const [lowDataMode, setLowDataMode] = useState(false);
  const [promotions, setPromotions] = useState(false);

  const renderSetting = (
    title: string,
    description: string,
    value: boolean,
    onToggle: (value: boolean) => void,
  ) => (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingDescription}>{description}</Text>
      </View>

      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{
          false: colors.border,
          true: colors.primary,
        }}
        thumbColor={colors.white}
      />
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <Text style={styles.heading}>Settings</Text>
        <Text style={styles.subtitle}>
          Manage your MarketLink app preferences.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>

        <View style={styles.card}>
          {renderSetting(
            "Push Notifications",
            "Receive notifications from MarketLink.",
            notifications,
            setNotifications,
          )}

          <View style={styles.divider} />

          {renderSetting(
            "Order Updates",
            "Get updates about your wholesale orders.",
            orderUpdates,
            setOrderUpdates,
          )}

          <View style={styles.divider} />

          {renderSetting(
            "Promotions & Offers",
            "Receive special offers and market promotions.",
            promotions,
            setPromotions,
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data & Connectivity</Text>

        <View style={styles.card}>
          {renderSetting(
            "Low Data Mode",
            "Reduce image loading and data usage.",
            lowDataMode,
            setLowDataMode,
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Information</Text>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Name</Text>
            <Text style={styles.infoValue}>MarketLink</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Platform</Text>
            <Text style={styles.infoValue}>MarketLink Marketplace</Text>
          </View>
        </View>
      </View>

      <Text style={styles.footer}>
        MarketLink — Bringing the market to you in one tap.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 24,
  },
  heading: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 6,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    gap: 12,
  },
  settingInfo: {
    flex: 1,
    gap: 5,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  settingDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    gap: 10,
  },
  infoLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
    textAlign: "right",
    flexShrink: 1,
  },
  footer: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
  },
});
