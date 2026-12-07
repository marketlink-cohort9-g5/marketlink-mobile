import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ScrollViewInstance,
} from "react-native";
import { useAuth } from "../../../src/context/AuthContext";
import { colors } from "../../../src/theme/colors";
import { spacing } from "../../../src/theme/spacing";
import { tips } from "../../../src/utils/tips";

export default function RetailerHomeScreen() {
  // Access the authenticated user from the AuthContext
  const { user } = useAuth();

  // State to track the active tip index for the MarketLink Tips section
  const [activeTipIndex, setActiveTipIndex] = useState(0);
  const tipScrollRef = useRef<ScrollViewInstance | null>(null);
  const { width: windowWidth } = useWindowDimensions();
  const bannerWidth = windowWidth - 48;

  // useEffect to automatically scroll through the tips every 4.5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTipIndex((currentIndex) => {
        const nextIndex = (currentIndex + 1) % tips.length;

        tipScrollRef.current?.scrollTo({
          x: nextIndex * bannerWidth,
          animated: true,
        });

        return nextIndex;
      });
    }, 4500);

    return () => clearInterval(interval);
  }, [bannerWidth]);

  //Manual swipe handler to update the active tip index when the user scrolls through the tips
  const handleTipScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / bannerWidth);

    setActiveTipIndex(index);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Welcome Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Welcome,</Text>
            <Text style={styles.shopName}>
              {user?.name?.split(" ")[0] ?? "Retailer"} 👋
            </Text>
          </View>

          <Pressable
            style={styles.notificationButton}
            onPress={() => router.push("/(retailer)/notifications" as any)}
          >
            <Text style={styles.notificationIcon}>🔔</Text>
          </Pressable>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <View style={styles.quickActionsGrid}>
            <Pressable
              style={styles.quickActionCard}
              onPress={() =>
                router.push("/(retailer)/(tabs)/categories" as any)
              }
            >
              <Text style={styles.quickActionIcon}>🛍️</Text>
              <Text style={styles.quickActionTitle}>Browse Products</Text>
              <Text style={styles.quickActionSubtitle}>
                Explore wholesale goods
              </Text>
            </Pressable>

            <Pressable
              style={styles.quickActionCard}
              onPress={() => router.push("/(retailer)/orders" as any)}
            >
              <Text style={styles.quickActionIcon}>📦</Text>
              <Text style={styles.quickActionTitle}>My Orders</Text>
              <Text style={styles.quickActionSubtitle}>
                Track your purchases
              </Text>
            </Pressable>

            <Pressable
              style={styles.quickActionCard}
              onPress={() => router.push("/(retailer)/saved" as any)}
            >
              <Text style={styles.quickActionIcon}>❤️</Text>
              <Text style={styles.quickActionTitle}>Saved Products</Text>
              <Text style={styles.quickActionSubtitle}>
                View your favourites
              </Text>
            </Pressable>

            <Pressable
              style={styles.quickActionCard}
              onPress={() => router.push("/(retailer)/(tabs)/cart" as any)}
            >
              <Text style={styles.quickActionIcon}>🛒</Text>
              <Text style={styles.quickActionTitle}>My Cart</Text>
              <Text style={styles.quickActionSubtitle}>
                Review your selections
              </Text>
            </Pressable>
          </View>
        </View>

        {/* MarketLink Tips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>MarketLink Tips</Text>

          <ScrollView
            ref={tipScrollRef}
            horizontal
            pagingEnabled
            snapToInterval={bannerWidth}
            snapToAlignment="start"
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleTipScrollEnd}
            style={styles.tipsScroll}
          >
            {tips.map((tip, index) => (
              <View
                key={index}
                style={[
                  styles.tipCard,
                  { width: bannerWidth - 12, marginRight: 12 },
                ]}
              >
                <Text style={styles.tipIcon}>{tip.icon}</Text>

                <Text style={styles.tipTitle}>{tip.title}</Text>

                <Text style={styles.tipMessage}>{tip.message}</Text>

                <Text style={styles.tipCounter}>
                  {index + 1} / {tips.length}
                </Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.tipDots}>
            {tips.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.tipDot,
                  activeTipIndex === index && styles.activeTipDot,
                ]}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },

  content: {
    padding: 24,
    paddingBottom: 32,
    gap: spacing.xl,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  welcomeText: {
    fontSize: 16,
    color: colors.textSecondary,
  },

  shopName: {
    fontSize: 23,
    fontWeight: "700",
    color: colors.text,
    marginTop: 4,
  },

  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  notificationIcon: {
    fontSize: 21,
  },

  section: {
    gap: spacing.md,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
  },

  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
  },

  quickActionCard: {
    width: "48%",
    minHeight: 150,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    justifyContent: "center",
    gap: 8,
  },

  quickActionIcon: {
    fontSize: 30,
    marginBottom: 4,
  },

  quickActionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },

  quickActionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },

  tipsScroll: {
    marginTop: 12,
  },

  tipCard: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 20,
    minHeight: 190,
    justifyContent: "center",
  },

  tipIcon: {
    fontSize: 28,
    marginBottom: 12,
  },

  tipTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.white,
    marginBottom: 8,
  },

  tipMessage: {
    fontSize: 14,
    color: colors.white,
    lineHeight: 21,
  },

  tipCounter: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.accent,
    marginTop: 14,
  },

  tipDots: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 14,
    gap: 7,
  },

  tipDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.border,
  },

  activeTipDot: {
    width: 20,
    backgroundColor: colors.primary,
  },
});
