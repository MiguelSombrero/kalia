import { useTranslation } from "react-i18next";
import { Text, useWindowDimensions, View } from "react-native";

import { StyleSwatch } from "@/components/StyleSwatch";
import { STACK_FROM_FONT_SCALE, textStyle } from "@/lib/design/fonts";
import { theme } from "@/lib/design/theme.generated";
import { createThemedStyles } from "@/lib/design/themedStyles";
import { PressFeedback } from "@/lib/motion/PressFeedback";

import type { AddableBeer } from "./model";

type BeerResultRowProps = { beer: AddableBeer; onPress: () => void };

export const BeerResultRow = ({ beer, onPress }: BeerResultRowProps) => {
  const styles = useStyles();
  const { t, i18n } = useTranslation();
  const stacked = useWindowDimensions().fontScale >= STACK_FROM_FONT_SCALE;
  const strength = `${new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 2 }).format(beer.abv)} %`;
  const held = beer.held > 0 ? t("catalog.inCellar", { count: beer.held }) : null;
  const pending = beer.pending ? t("catalogFilters.waitingForReview") : null;
  const spoken = [beer.name, beer.brewery, beer.style, strength, held, pending].filter(Boolean).join(", ");

  return (
    <PressFeedback testID="beer-result" role="button" accessibilityLabel={spoken} onPress={onPress} style={[styles.row, stacked && styles.rowStacked]}>
      <StyleSwatch style={beer.style} />
      <View style={stacked ? styles.textStacked : styles.text}>
        <Text style={styles.name}>{beer.name}</Text>
        <Text style={styles.facts}>{`${beer.brewery} · ${beer.style}`}</Text>
        {held ? <Text style={styles.held}>{held}</Text> : null}
        {pending ? <Text style={styles.tag}>{pending}</Text> : null}
      </View>
      <Text style={styles.strength}>{strength}</Text>
    </PressFeedback>
  );
};

const useStyles = createThemedStyles((colors) => ({
  row: { flexDirection: "row", alignItems: "center", gap: theme.spacing.tight, minHeight: theme.spacing.touch, paddingVertical: theme.spacing.small, borderBottomWidth: 1, borderBottomColor: colors.divider },
  rowStacked: { flexDirection: "column", alignItems: "flex-start" },
  // token-exception: lets the name column shrink below its longest line, so a long name wraps instead of pushing the strength off the row.
  text: { flex: 1, minWidth: 0 },
  textStacked: { alignSelf: "stretch" },
  name: { ...textStyle("body", "bold"), color: colors.foreground },
  facts: { ...textStyle("supporting", "medium"), color: colors["muted-foreground"] },
  held: { ...textStyle("supporting", "bold"), color: colors.foreground },
  tag: { ...textStyle("label", "bold"), alignSelf: "flex-start", marginTop: theme.spacing.small, paddingHorizontal: theme.spacing.small, borderWidth: 1, borderColor: colors.border, borderRadius: theme.radius.card, color: colors.foreground },
  strength: { ...textStyle("body", "bold"), color: colors.foreground, flexShrink: 0 },
}));
