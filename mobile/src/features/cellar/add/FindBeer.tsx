import { useTranslation } from "react-i18next";
import { FlatList, Text, View } from "react-native";

import { ActionButton } from "@/components/ActionButton";
import { BodyText } from "@/components/BodyText";
import { ErrorAlert } from "@/components/ErrorAlert";
import { LoadingState } from "@/components/LoadingState";
import { spacing } from "@/components/metrics";
import { SearchField } from "@/components/SearchField";
import { useAnnounce } from "@/lib/a11y/useAnnounce";
import { textStyle } from "@/lib/design/fonts";
import { theme } from "@/lib/design/theme.generated";
import { createThemedStyles } from "@/lib/design/themedStyles";

import { BeerResultRow } from "./BeerResultRow";
import type { AddableBeer, AddSearch } from "./model";

type FindBeerProps = {
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: () => void;
  search: AddSearch;
  held: AddableBeer[];
  onPick: (beer: AddableBeer) => void;
  onSuggest: (name: string) => void;
};

export const FindBeer = ({ query, onQueryChange, onSearch, search, held, onPick, onSuggest }: FindBeerProps) => {
  const styles = useStyles();
  const { t } = useTranslation();
  const name = query.trim();
  const noMatch = search.status === "found" && search.beers.length === 0;
  const noMatchMessage = t("addForm.noMatch", { query: name });
  useAnnounce(noMatch ? noMatchMessage : "");

  const beers = search.status === "found" ? search.beers : search.status === "idle" ? held : [];
  const suggest = <ActionButton variant={noMatch ? "primary" : "secondary"} label={t("addForm.suggest", { query: name })} onPress={() => onSuggest(name)} />;

  const header = (
    <View style={styles.header}>
      <View style={styles.field}>
        <SearchField value={query} onChange={onQueryChange} onSubmit={onSearch} label={t("addForm.search.label")} placeholder={t("addForm.search.placeholder")} clearLabel={t("catalogFilters.clearSearch")} />
      </View>
      {search.status === "idle" ? (
        held.length > 0 ? (
          <Text role="heading" style={styles.section}>
            {t("addForm.held")}
          </Text>
        ) : (
          <BodyText tone="muted">{t("addForm.hint")}</BodyText>
        )
      ) : null}
      {search.status === "searching" ? <LoadingState label={t("catalog.add.searching")} placeholders={2} /> : null}
      {search.status === "failed" ? <ErrorAlert message={t("addForm.searchFailed")} error={search.error} onRetry={search.onRetry} /> : null}
      {noMatch ? <BodyText tone="muted">{noMatchMessage}</BodyText> : null}
    </View>
  );

  const footer =
    search.status === "found" ? (
      <View style={styles.footer}>
        <View style={spacing.lines}>
          {search.onShowMore ? <ActionButton variant="secondary" label={t("catalogFilters.more")} onPress={search.onShowMore} busy={search.loadingMore} /> : null}
          {suggest}
        </View>
      </View>
    ) : null;

  return (
    <FlatList
      testID="find-beer"
      data={beers}
      keyExtractor={(beer) => beer.id}
      renderItem={({ item }) => <BeerResultRow beer={item} onPress={() => onPick(item)} />}
      ListHeaderComponent={header}
      ListFooterComponent={footer ?? undefined}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
    />
  );
};

const useStyles = createThemedStyles((colors) => ({
  content: { padding: theme.spacing.medium, paddingBottom: theme.spacing.large },
  header: { gap: theme.spacing.medium, marginBottom: theme.spacing.small },
  field: { flexDirection: "row" },
  section: { ...textStyle("label", "bold"), textTransform: "uppercase", color: colors["muted-foreground"] },
  footer: { paddingTop: theme.spacing.medium },
}));
