import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export function AuthBrandHeader() {
  const theme = useTheme();

  return (
    <View>
      <View style={styles.logoRow}>
        <Image
          source={require("@/assets/images/hane.png")}
          contentFit="contain"
          contentPosition="left"
          accessibilityLabel="Hane Notes"
          style={styles.logo}
        />
      </View>

      <View style={styles.headlineRow}>
        <Text
          style={[styles.headline, { color: theme.text }, { marginBottom: 23 }]}
        >
          {" "}
          Where your thoughts{" "}
        </Text>
        <View
          style={[
            styles.highlightBadge,
            { backgroundColor: theme.brandAccent },
          ]}
        >
          <Text
            style={[styles.headline, { color: theme.brandAccentForeground }]}
          >
            take shape
          </Text>
        </View>
      </View>

      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Your personal spatial studio to capture ideas, arrange notes on an
        infinite canvas, and organize local folders without friction.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  logoRow: {
    marginBottom: Spacing.five,
    alignItems: "flex-start",
  },
  logo: {
    width: 92,
    height: 28,
    borderRadius: 6,
  },
  headlineRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  headline: {
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 36,
  },
  highlightBadge: {
    borderRadius: 8,
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 22,
  },
});
