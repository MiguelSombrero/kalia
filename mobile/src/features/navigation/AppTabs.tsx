import { Tabs, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { type ColorValue, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { TAB_BAR_CONTENT_HEIGHT } from "@/components/metrics";
import { tabLabelScale, textStyle } from "@/lib/design/fonts";
import { theme } from "@/lib/design/theme.generated";
import { createThemedStyles } from "@/lib/design/themedStyles";
import { useThemeColors } from "@/lib/design/useThemeColors";
import { easingFor } from "@/lib/motion/easing";
import { useReducedMotion } from "@/lib/motion/reducedMotion";

import { AddIcon } from "./AddIcon";
import { TabIcon } from "./TabIcon";
import { ICON_BOX, type TabIconName } from "./tabIcons";

const tabOptions = (title: string, icon: TabIconName) => ({
  title,
  tabBarAccessibilityLabel: title,
  tabBarIcon: ({ focused, color }: { focused: boolean; color: ColorValue }) => <TabIcon name={icon} focused={focused} color={color} />,
});

export const AppTabs = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const styles = useStyles();

  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        animation: reducedMotion ? "none" : "fade",
        transitionSpec: { animation: "timing", config: { duration: theme.duration.tab, easing: easingFor("in-out") } },
        tabBarStyle: [styles.bar, { height: TAB_BAR_CONTENT_HEIGHT + insets.bottom }],
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors["muted-foreground"],
        tabBarIconStyle: ICON_BOX,
        tabBarLabel: ({ focused, color, children }) => <Text {...tabLabelScale} style={[focused ? styles.labelOn : styles.label, { color }]}>{children}</Text>,
      }}
    >
      <Tabs.Screen name="index" options={{ href: null }} />
      <Tabs.Screen name="feed" options={tabOptions(t("nav.feed"), "feed")} />
      <Tabs.Screen name="catalog" options={tabOptions(t("nav.catalog"), "catalog")} />
      <Tabs.Screen
        name="add"
        listeners={{ tabPress: (event) => { event.preventDefault(); router.push("/add-sheet"); } }}
        options={{
          title: t("mobileNavigation.add"),
          tabBarAccessibilityLabel: t("mobileNavigation.addTitle"),
          // Do not hide the label with tabBarShowLabel: the bar reads it from the focused tab only, so Add's title is drawn beneath the circle.
          tabBarLabel: () => null,
          tabBarIcon: () => <AddIcon />,
          tabBarIconStyle: { width: theme.spacing.touch, height: theme.spacing.touch },
        }}
      />
      <Tabs.Screen name="cellar" options={tabOptions(t("nav.cellar"), "cellar")} />
      <Tabs.Screen name="profile" options={tabOptions(t("profile.title"), "profile")} />
    </Tabs>
  );
};

const useStyles = createThemedStyles((colors) => ({
  bar: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors["bar-edge"] },
  label: textStyle("supporting", "medium"),
  labelOn: textStyle("supporting", "bold"),
}));
