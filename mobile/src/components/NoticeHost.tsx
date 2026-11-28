import { type StyleProp, Text, View, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";

import { textStyle } from "@/lib/design/fonts";
import { theme } from "@/lib/design/theme.generated";
import { createThemedStyles } from "@/lib/design/themedStyles";
import { useThemeColors } from "@/lib/design/useThemeColors";
import { useNotice } from "@/lib/notice/store";

import { EDGE } from "./metrics";

const TICK = 20;

type NoticeHostProps = { style?: StyleProp<ViewStyle> };

export const NoticeHost = ({ style }: NoticeHostProps) => {
  const message = useNotice((state) => state.message);
  const styles = useStyles();
  const colors = useThemeColors();
  if (!message) return null;
  return (
    <View testID="notice" pointerEvents="none" style={style}>
      <View style={styles.notice}>
        <View testID="notice-mark" style={styles.mark} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Svg width={TICK} height={TICK} viewBox="0 0 20 20">
            <Path d="M4 10.5l4 4 8-9" fill="none" stroke={colors["success-foreground"]} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </View>
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
};

const useStyles = createThemedStyles((colors) => ({
  notice: { flexDirection: "row", alignItems: "stretch", overflow: "hidden", borderWidth: EDGE, borderColor: colors.border, borderRadius: theme.radius.card, backgroundColor: colors.surface },
  mark: { justifyContent: "center", paddingHorizontal: theme.spacing.tight, backgroundColor: colors.success },
  // token-exception: lets the message shrink below its longest line, so it wraps beside the mark.
  message: { ...textStyle("body", "bold"), color: colors.foreground, flex: 1, minWidth: 0, padding: theme.spacing.medium },
}));
