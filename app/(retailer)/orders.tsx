import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../src/theme/colors";

const mockOrders = [
  {
    id: "ML-2026-001",
    supplier: "Adekunle Food Supplies",
    date: "2 December 2026",
    items: "50kg Rice, 25kg Beans",
    total: 185000,
    status: "Confirmed",
  },
  {
    id: "ML-2026-002",
    supplier: "Mama Titi Wholesale",
    date: "1 December 2026",
    items: "20 Litres Palm Oil",
    total: 76000,
    status: "Ready",
  },
  {
    id: "ML-2026-003",
    supplier: "Jakande Grains Depot",
    date: "29 November 2026",
    items: "100kg Garri",
    total: 95000,
    status: "Completed",
  },
  {
    id: "ML-2026-004",
    supplier: "Bola Provision Store",
    date: "28 November 2026",
    items: "30kg Beans",
    total: 54000,
    status: "Pending",
  },
];

export default function OrdersScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <Text style={styles.heading}>My Orders</Text>
        <Text style={styles.subtitle}>
          Track and manage your wholesale purchases.
        </Text>
      </View>

      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>4</Text>
          <Text style={styles.summaryLabel}>Total Orders</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>2</Text>
          <Text style={styles.summaryLabel}>In Progress</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>1</Text>
          <Text style={styles.summaryLabel}>Completed</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Recent Orders</Text>

      {mockOrders.map((order) => (
        <View key={order.id} style={styles.orderCard}>
          <View style={styles.orderHeader}>
            <View>
              <Text style={styles.orderId}>{order.id}</Text>
              <Text style={styles.date}>{order.date}</Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                order.status === "Confirmed" && styles.confirmed,
                order.status === "Ready" && styles.ready,
                order.status === "Completed" && styles.completed,
                order.status === "Pending" && styles.pending,
              ]}
            >
              <Text style={styles.statusText}>{order.status}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.supplier}>{order.supplier}</Text>
          <Text style={styles.items}>{order.items}</Text>

          <View style={styles.orderFooter}>
            <Text style={styles.totalLabel}>Order Total</Text>
            <Text style={styles.total}>
              ₦{order.total.toLocaleString("en-NG")}
            </Text>
          </View>
        </View>
      ))}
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
    gap: 20,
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
  summaryContainer: {
    flexDirection: "row",
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryNumber: {
    fontSize: 23,
    fontWeight: "700",
    color: colors.primary,
  },
  summaryLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 5,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
  },
  orderCard: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  orderId: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
  },
  date: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  confirmed: {
    backgroundColor: "#DBEAFE",
  },
  ready: {
    backgroundColor: "#FEF3C7",
  },
  completed: {
    backgroundColor: "#DCFCE7",
  },
  pending: {
    backgroundColor: "#F3F4F6",
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  supplier: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  items: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  orderFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
  },
  totalLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  total: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.primary,
  },
});
