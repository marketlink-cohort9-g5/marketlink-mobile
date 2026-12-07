import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../src/context/AuthContext";
import { colors } from "../../src/theme/colors";

export default function ProfileScreen() {
  // Access the user from the AuthContext
  const { user } = useAuth();

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ML";
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <Text style={styles.heading}>My Profile</Text>
        <Text style={styles.subtitle}>
          Manage your personal and business information.
        </Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user?.name ?? "Your Name"}</Text>

        {/* Display the user's role or a default message */}
        <Text style={styles.businessName}>
          {user?.role === "retailer"
            ? "MarketLink Retailer"
            : "MarketLink Wholesaler"}
        </Text>
        <View style={styles.memberBadge}>
          <Text style={styles.memberText}>MarketLink Retailer</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Full Name</Text>
          <Text style={styles.value}>{user?.name ?? "Not available"}</Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Phone Number</Text>
          <Text style={styles.value}>{user?.phone ?? "Not available"}</Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Email Address</Text>
          <Text style={styles.value}>{user?.email ?? "Not provided"}</Text>
        </View>
      </View>

      {/* Business Information Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Business Information</Text>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Business Name</Text>
          <Text style={styles.value}>{user?.shopName ?? "Not set up yet"}</Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Business Type</Text>
          <Text style={styles.value}>{user?.shopType ?? "Not set up yet"}</Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Business Address</Text>
          <Text style={styles.value}>
            {user?.shopAddress ?? "Not set up yet"}
          </Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>MarketLink Member</Text>
        <Text style={styles.brand}>MarketLink</Text>
      </View>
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
    gap: 22,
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
  profileCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.white,
  },
  name: {
    fontSize: 21,
    fontWeight: "700",
    color: colors.text,
  },
  businessName: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 5,
  },
  memberBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 12,
  },
  memberText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 5,
  },
  value: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  footer: {
    alignItems: "center",
    gap: 6,
    marginTop: 5,
  },
  footerText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  brand: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },
});
