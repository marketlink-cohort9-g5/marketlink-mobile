import { Ionicons } from "@react-native-vector-icons/ionicons/static";
import { router } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";

type Action = "approve" | "reject" | "correction" | null;
const businesses = [
  { name: "PrimeMart Wholesaler", category: "Rice & Garri", status: "Pending" },
  { name: "MegaStock Trader", category: "Indomie & Spaghetti", status: "Pending" },
  { name: "Global Trade Hub", category: "Indomie & Spaghetti", status: "Pending" },
  { name: "Mama Gold", category: "Indomie & Spaghetti", status: "Approved" },
  { name: "Golden Grain Ltd", category: "Grains & Staples", status: "Rejected" },
];

export default function AdminBusinessScreen() {
  const [filter, setFilter] = useState("Pending");
  const [selected, setSelected] = useState<(typeof businesses)[number] | null>(null);
  const [action, setAction] = useState<Action>(null);
  const [note, setNote] = useState("");
  const visible = businesses.filter((item) => item.status === filter);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>Verification</Text>
        <Text style={styles.subtitle}>Review wholesaler applications.</Text>
      </View>
      <View style={styles.filters}>
        {["Pending", "Approved", "Rejected"].map((item) => (
          <Pressable key={item} style={[styles.filter, filter === item && styles.filterActive]} onPress={() => setFilter(item)}>
            <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item} ({item === "Pending" ? 27 : item === "Approved" ? 721 : 94})</Text>
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {visible.map((item) => (
          <Pressable key={item.name} style={styles.businessRow} onPress={() => router.push({ pathname: "/(admin)/business/[id]", params: { id: item.name } })}>
            <View style={styles.avatar}><Ionicons name="person" size={24} color={colors.white} /></View>
            <View style={styles.businessText}><Text style={styles.businessName}>{item.name}</Text><Text style={styles.businessCategory}>{item.category}</Text></View>
            <Ionicons name="chevron-forward" size={20} color={colors.text} />
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={Boolean(selected)} transparent animationType="slide" onRequestClose={() => setSelected(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {action ? (
              <>
                <View style={[styles.actionIcon, action === "reject" ? { backgroundColor: "#fee2e2" } : { backgroundColor: "#dbeafe" }]}>
                  <Ionicons name={action === "approve" ? "shield-checkmark" : action === "reject" ? "folder-open" : "create"} size={40} color={action === "reject" ? colors.error : colors.primary} />
                </View>
                <Text style={styles.modalTitle}>{action === "approve" ? "Approve Wholesaler?" : action === "reject" ? "Rejected Application?" : "Request Correction"}</Text>
                <Text style={styles.modalText}>{action === "approve" ? "This business will become an approved wholesaler on MarketLink." : action === "reject" ? "Provide a reason for rejecting this wholesaler application." : "Tell the wholesaler what information needs to be corrected."}</Text>
                {action !== "approve" ? <TextInput style={styles.note} multiline value={note} onChangeText={setNote} placeholder={action === "reject" ? "Enter the reason for rejection" : "Please upload the corrected documents"} /> : null}
                <View style={styles.modalActions}>
                  <AppButton title="Cancel" variant="secondary" onPress={() => setAction(null)} fullWidth={false} style={styles.modalButton} />
                  <AppButton title={action === "approve" ? "Approved" : action === "reject" ? "Reject Application" : "Send Request"} variant={action === "reject" ? "outlineAccent" : "primary"} onPress={() => { setAction(null); setSelected(null); setNote(""); }} fullWidth={false} style={styles.modalButton} />
                </View>
              </>
            ) : (
              <>
                <View style={styles.modalHeader}>
                  <Pressable onPress={() => setSelected(null)}><Ionicons name="arrow-back" size={24} color={colors.text} /></Pressable>
                  <Text style={styles.modalTitleSmall}>Business Details</Text>
                </View>
                <View style={styles.detailName}><View style={styles.avatar}><Ionicons name="person" size={24} color={colors.white} /></View><View><Text style={styles.businessName}>{selected?.name}</Text><Text style={styles.businessCategory}>Business ID: MLW-2026</Text></View></View>
                <View style={styles.documentGrid}>
                  {["Shop Photograph", "CAC Document", "Passport", "Proof of Verification"].map((doc) => <View style={styles.document} key={doc}><Ionicons name="document-text-outline" size={28} color={colors.primary} /><Text style={styles.documentText}>{doc}</Text></View>)}
                </View>
                {selected?.status === "Pending" ? (
                  <View style={styles.detailActions}>
                    <AppButton title="Reject" variant="outlineAccent" onPress={() => setAction("reject")} fullWidth={false} style={styles.modalButton} />
                    <AppButton title="Request Correction" variant="secondary" onPress={() => setAction("correction")} fullWidth={false} style={styles.modalButton} />
                    <AppButton title="Approved" onPress={() => setAction("approve")} fullWidth={false} style={styles.modalButton} />
                  </View>
                ) : null}
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  title: { fontSize: 26, fontWeight: typography.fontWeight.bold },
  subtitle: { color: colors.textSecondary },
  filters: { flexDirection: "row", gap: spacing.xs, padding: spacing.lg },
  filter: { flex: 1, minHeight: 42, borderWidth: 1, borderColor: colors.border, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: colors.white },
  filterActive: { borderColor: colors.primary, backgroundColor: "#eff6ff" },
  filterText: { fontSize: 11, color: colors.textSecondary, fontWeight: typography.fontWeight.semiBold },
  filterTextActive: { color: colors.primary },
  list: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  businessRow: { flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: spacing.md },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: "#e5e7eb", alignItems: "center", justifyContent: "center", marginRight: spacing.md },
  businessText: { flex: 1 },
  businessName: { fontWeight: typography.fontWeight.bold, color: colors.text },
  businessCategory: { color: colors.textSecondary, fontSize: 12 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(15,23,42,.45)", justifyContent: "center", padding: spacing.lg },
  modalCard: { maxWidth: 440, width: "100%", alignSelf: "center", backgroundColor: colors.white, borderRadius: 16, padding: spacing.xl, alignItems: "center", gap: spacing.md },
  actionIcon: { width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center" },
  modalTitle: { fontSize: 24, fontWeight: typography.fontWeight.bold, textAlign: "center" },
  modalText: { color: colors.textSecondary, textAlign: "center" },
  note: { width: "100%", minHeight: 110, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: spacing.md, textAlignVertical: "top" },
  modalActions: { width: "100%", flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm },
  modalButton: { flex: 1, minWidth: 0 },
  modalHeader: { width: "100%", flexDirection: "row", alignItems: "center", gap: spacing.md },
  modalTitleSmall: { fontSize: 20, fontWeight: typography.fontWeight.bold },
  detailName: { width: "100%", flexDirection: "row", alignItems: "center" },
  documentGrid: { width: "100%", flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  document: { width: "48%", height: 90, borderWidth: 1, borderColor: colors.border, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  documentText: { fontSize: 11, textAlign: "center", marginTop: spacing.xs },
  detailActions: { width: "100%", flexDirection: "row", gap: spacing.sm },
});
