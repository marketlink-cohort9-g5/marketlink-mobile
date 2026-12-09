import { router } from "expo-router";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton } from "@/components/ui/AppButton";
import { colors } from "@/theme/colors";
import { spacing } from "@/theme/spacing";
import { typography } from "@/theme/typography";
import { resetToRoute } from "@/utils/navigation";

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* MarketLink Logo */}
        <View style={styles.logoContainer}>
          <Image
            source={require("../../../assets/images/marketlink/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {/* Welcome Illustration */}
        <View style={styles.illustrationContainer}>
          <Image
            source={require("../../../assets/images/marketlink/welcome.jpg")}
            style={styles.welcomeImage}
            resizeMode="cover"
          />
        </View>

        {/* Headline & Supporting Copy */}
        <Text style={styles.heading}>{"Your Marketplace,\nJust A Tap Away"}</Text>

        <Text style={styles.description}>
          Buy and sell everyday products with ease.
        </Text>

        <Text style={styles.description}>
          Connect with trusted wholesalers and retailers on MarketLink.
        </Text>

        {/* Primary Action */}
        <AppButton
          title="Get Started"
          variant="accent"
          onPress={() => router.push("/(auth)/onboarding")}
        />

        {/* Sign In Section */}
        <Text style={styles.accountText}>Already have an account?</Text>

        <AppButton
          title="Sign In"
          variant="outlineAccent"
          onPress={() => resetToRoute("/(auth)/login")}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  scrollView: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    padding: spacing.xl,
    gap: spacing.lg,
    alignItems: "flex-start",
  },

  logoContainer: {
    width: "100%",
    alignItems: "center",
  },

  logo: {
    width: "100%",
    height: 115,
  },

  illustrationContainer: {
    width: "100%",
    aspectRatio: 1,
    maxHeight: 360,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: colors.background,
  },

  welcomeImage: {
    width: "100%",
    height: "100%",
  },

  heading: {
    fontSize: typography.fontSize.heading,
    fontWeight: typography.fontWeight.bold,
    color: colors.text,
    letterSpacing: 1.6,
    textAlign: "left",
    width: "100%",
  },

  description: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.regular,
    color: colors.textSecondary,
    textAlign: "center",
    width: "100%",
  },

  accountText: {
    fontSize: typography.fontSize.body,
    fontWeight: typography.fontWeight.regular,
    color: colors.text,
    textAlign: "left",
  },
});
