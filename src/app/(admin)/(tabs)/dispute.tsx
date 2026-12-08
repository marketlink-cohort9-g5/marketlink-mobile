import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

const disputes = [
  { id: "DSP-00124", party: "Mama Gold", status: "Open", color: colors.primary, detail: "Retailer vs Wholesaler" },
  { id: "DSP-00125", party: "PrimeMart Wholesaler", status: "Under Review", color: colors.accent, detail: "Quantity & quality dispute" },
  { id: "DSP-00126", party: "Global Trade Hub", status: "Resolved", color: "#16a34a", detail: "Payment resolution" },
];

export default function AdminDisputesScreen() {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<(typeof disputes)[number] | null>(null);
  const [resolution, setResolution] = useState("Refund Retailer");
  const [note, setNote] = useState("");
  const visible = disputes.filter((item) => filter === "All" || item.status === filter);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.hero}>
        <Text style={styles.title}>Resolve Disputes</Text>
        <Text style={styles.subtitle}>Review and manage reported issues.</Text>
      </View>
      <View style={styles.stats}>
        <View style={styles.stat}><Text style={styles.statLabel}>Total Disputes</Text><Text style={styles.statValue}>24</Text></View>
        <View style={styles.stat}><Text style={styles.statLabel}>Open Dispute</Text><Text style={styles.statValue}>8</Text></View>
        <View style={styles.stat}><Text style={styles.statLabel}>Under Review</Text><Text style={styles.statValue}>6</Text></View>
        <View style={styles.stat}><Text style={styles.statLabel}>Resolved</Text><Text style={styles.statValue}>10</Text></View>
      </View>
      <View style={styles.search}><Ionicons name="search-outline" size={20} color={colors.textLight} /><TextInput style={styles.searchInput} placeholder="Search by dispute ID, retailer or wholesaler" /></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {["All", "Open", "Under Review", "Resolved"].map((item) => (
          <Pressable key={item} style={[styles.filter, filter === item && styles.filterActive]} onPress={() => setFilter(item)}><Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text></Pressable>
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={styles.list}>
        {visible.map((item) => (
          <Pressable key={item.id} style={styles.card} onPress={() => setSelected(item)}>
            <View style={styles.cardTop}><View><Text style={styles.id}>{item.id}</Text><Text style={styles.party}>{item.party}</Text></View><View style={[styles.badge, { backgroundColor: item.color }]}><Text style={styles.badgeText}>{item.status}</Text></View></View>
            <Text style={styles.detail}>{item.detail}</Text>
            <View style={styles.cardBottom}><Text style={styles.date}>Dec 3, 2026</Text><Ionicons name="chevron-forward" size={18} /></View>
            <AppButton title="View Details" variant="secondary" size="sm" onPress={() => setSelected(item)} />
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={Boolean(selected)} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}><Pressable onPress={() => setSelected(null)}><Ionicons name="arrow-back" size={24} color={colors.text} /></Pressable><Text style={styles.modalTitle}>Dispute Details</Text></View>
            <Text style={styles.modalId}>{selected?.id}</Text>
            <View style={styles.parties}><View style={styles.partyBox}><Text style={styles.partyLabel}>Retailer</Text><Text style={styles.partyName}>Mama Gold</Text></View><View style={styles.partyBox}><Text style={styles.partyLabel}>Wholesaler</Text><Text style={styles.partyName}>PrimeMart</Text></View></View>
            <View style={styles.description}><Text style={styles.descriptionTitle}>Complaint Description</Text><Text style={styles.descriptionText}>Items received are different from what was ordered. The products quality is poor.</Text></View>
            <Text style={styles.sectionTitle}>Set Resolution Decision</Text>
            {["Refund Retailer", "Release Payment", "Other Resolution"].map((item) => (
              <Pressable key={item} style={styles.radioRow} onPress={() => setResolution(item)}><Ionicons name={resolution === item ? "radio-button-on" : "radio-button-off"} size={22} color={colors.primary} /><Text style={styles.radioText}>{item}</Text></Pressable>
            ))}
            <Text style={styles.fieldLabel}>Resolution Notes</Text><TextInput style={styles.note} multiline value={note} onChangeText={setNote} placeholder="Add a short resolution note" />
            <AppButton title="Confirm Resolution" onPress={() => setSelected(null)} />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceMuted },
  hero: { backgroundColor: colors.primary, padding: spacing.lg, paddingBottom: spacing.xl },
  title: { color: colors.white, fontSize: 26, fontWeight: typography.fontWeight.bold },
  subtitle: { color: colors.white, marginTop: spacing.xs },
  stats: { flexDirection: "row", flexWrap: "wrap", padding: spacing.lg, gap: spacing.sm },
  stat: { width: "48%", height: 74, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.sm, justifyContent: "center" },
  statLabel: { color: colors.textSecondary, fontSize: 11 },
  statValue: { fontSize: 22, fontWeight: typography.fontWeight.bold },
  search: { height: 48, marginHorizontal: spacing.lg, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: colors.white, flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.md, gap: spacing.sm },
  searchInput: { flex: 1 },
  filters: { padding: spacing.lg, gap: spacing.sm },
  filter: { height: 36, borderWidth: 1, borderColor: colors.border, borderRadius: 18, paddingHorizontal: spacing.md, alignItems: "center", justifyContent: "center", backgroundColor: colors.white },
  filterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.textSecondary, fontSize: 12 },
  filterTextActive: { color: colors.white, fontWeight: typography.fontWeight.bold },
  list: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingBottom: 90 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md, gap: spacing.sm },
  cardTop: { flexDirection: "row", justifyContent: "space-between" },
  id: { fontWeight: typography.fontWeight.bold },
  party: { color: colors.textSecondary, fontSize: 12 },
  badge: { height: 24, borderRadius: 12, paddingHorizontal: spacing.sm, justifyContent: "center" },
  badgeText: { color: colors.white, fontSize: 10, fontWeight: typography.fontWeight.bold },
  detail: { color: colors.textSecondary, fontSize: 12 },
  cardBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  date: { color: colors.textLight, fontSize: 11 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(15,23,42,.45)", justifyContent: "flex-end" },
  modalCard: { maxHeight: "92%", backgroundColor: colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: spacing.xl, gap: spacing.sm },
  modalHeader: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  modalTitle: { fontSize: 20, fontWeight: typography.fontWeight.bold },
  modalId: { fontWeight: typography.fontWeight.bold },
  parties: { flexDirection: "row", gap: spacing.sm },
  partyBox: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.sm },
  partyLabel: { color: colors.textSecondary, fontSize: 11 },
  partyName: { fontWeight: typography.fontWeight.bold },
  description: { borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.sm },
  descriptionTitle: { fontWeight: typography.fontWeight.bold },
  descriptionText: { color: colors.textSecondary, fontSize: 12, marginTop: spacing.xs },
  sectionTitle: { fontWeight: typography.fontWeight.bold, marginTop: spacing.sm },
  radioRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  radioText: { fontWeight: typography.fontWeight.semiBold },
  fieldLabel: { fontWeight: typography.fontWeight.bold, marginTop: spacing.sm },
  note: { height: 90, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.md, textAlignVertical: "top" },
});
