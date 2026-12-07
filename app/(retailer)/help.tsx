import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors } from "../../src/theme/colors";

const faqs = [
  {
    question: "How do I place a wholesale order?",
    answer:
      "Browse products, compare prices from different wholesalers, add your preferred items to your cart and submit your order.",
  },
  {
    question: "When do I make payment?",
    answer:
      "Payment is requested after your order has been confirmed by the wholesaler. You can choose an available payment or pickup arrangement.",
  },
  {
    question: "Can I cancel an order?",
    answer:
      "You can cancel an order when its current status allows cancellation. Check your order details for available actions.",
  },
  {
    question: "How do I track my order?",
    answer:
      "Open My Orders from the navigation drawer to view your order status and follow its progress.",
  },
  {
    question: "How do I contact a wholesaler?",
    answer:
      "Open the relevant product or order details to view the available wholesaler contact and communication options.",
  },
  {
    question: "What is Low Data Mode?",
    answer:
      "Low Data Mode reduces image loading and unnecessary data usage to help you browse MarketLink with less internet consumption.",
  },
];

export default function HelpScreen() {
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <Text style={styles.heading}>Help & Support</Text>
        <Text style={styles.subtitle}>
          Find answers to common questions about MarketLink.
        </Text>
      </View>

      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeIcon}>💬</Text>
        <Text style={styles.welcomeTitle}>How can we help you?</Text>
        <Text style={styles.welcomeDescription}>
          We've put together answers to some questions retailers commonly ask.
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>

      {faqs.map((faq, index) => (
        <View key={index} style={styles.faqCard}>
          <View style={styles.questionRow}>
            <Text style={styles.questionNumber}>{index + 1}</Text>
            <Text style={styles.question}>{faq.question}</Text>
          </View>

          <Text style={styles.answer}>{faq.answer}</Text>
        </View>
      ))}

      <View style={styles.contactCard}>
        <Text style={styles.contactTitle}>Still need help?</Text>
        <Text style={styles.contactDescription}>
          Our support team will be available to assist you with your MarketLink
          experience.
        </Text>

        <View style={styles.contactButton}>
          <Text style={styles.contactButtonText}>Contact Support</Text>
        </View>

        <Text style={styles.note}>
          Support contact details will be added when the support service is
          connected.
        </Text>
      </View>

      <Text style={styles.footer}>
        MarketLink · Bringing the market to you in one tap.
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
    lineHeight: 21,
  },
  welcomeCard: {
    backgroundColor: colors.primaryLight,
    padding: 22,
    borderRadius: 16,
    alignItems: "center",
    gap: 10,
  },
  welcomeIcon: {
    fontSize: 36,
  },
  welcomeTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.primary,
  },
  welcomeDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
  },
  faqCard: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  questionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  questionNumber: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    color: colors.primary,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
    textAlignVertical: "center",
    overflow: "hidden",
  },
  question: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  answer: {
    fontSize: 13,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  contactCard: {
    backgroundColor: colors.white,
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    gap: 12,
  },
  contactTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
  },
  contactDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: "center",
  },
  contactButton: {
    backgroundColor: colors.accent,
    paddingVertical: 13,
    paddingHorizontal: 25,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  contactButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
  note: {
    fontSize: 11,
    color: colors.textLight,
    textAlign: "center",
  },
  footer: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 5,
  },
});
