import { StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { theme } from "@/lib/design/theme.generated";

import { TAB_BAR_CONTENT_HEIGHT } from "./metrics";
import { NoticeHost } from "./NoticeHost";

export const TabBarNotice = () => {
  const insets = useSafeAreaInsets();
  return <NoticeHost style={[styles.floating, { bottom: insets.bottom + TAB_BAR_CONTENT_HEIGHT + theme.spacing.small }]} />;
};

const styles = StyleSheet.create({
  floating: { position: "absolute", left: theme.spacing.medium, right: theme.spacing.medium },
});
