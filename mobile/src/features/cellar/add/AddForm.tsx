import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ActionButton } from "@/components/ActionButton";
import { BodyText } from "@/components/BodyText";
import { spacing } from "@/components/metrics";
import { Sheet } from "@/components/Sheet";
import { TextButton } from "@/components/TextButton";
import { titleScale } from "@/lib/design/fonts";
import { theme } from "@/lib/design/theme.generated";
import { createThemedStyles } from "@/lib/design/themedStyles";

import { BottleFields, useBottleForm } from "../BottleFields";
import type { BottleFormValues } from "../bottleFormSchema";
import { ChosenBeer } from "./ChosenBeer";
import { FindBeer } from "./FindBeer";
import type { AddableBeer, AddSearch } from "./model";

type AddAccess = { signedIn: true } | { signedIn: false; onSignIn: () => void; signingIn: boolean; failed: boolean };

type AddFormProps = {
  access: AddAccess;
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: () => void;
  search: AddSearch;
  held: AddableBeer[];
  picked: AddableBeer | null;
  onPick: (beer: AddableBeer) => void;
  onChangeBeer?: () => void;
  onSuggest: (name: string) => void;
  onSubmit: (beer: AddableBeer, values: BottleFormValues) => void | Promise<void>;
  onClose: () => void;
  error?: (retry: () => void) => ReactNode;
};

export const AddForm = ({ access, query, onQueryChange, onSearch, search, held, picked, onPick, onChangeBeer, onSuggest, onSubmit, onClose, error }: AddFormProps) => {
  const styles = useStyles();
  const { t } = useTranslation();
  const bottles = useBottleForm();
  const closeLabel = t("mobileNavigation.close");

  if (!access.signedIn) {
    return (
      <Sheet title={t("addForm.signIn.title")} closeLabel={closeLabel} onClose={onClose} closeDisabled={access.signingIn}>
        <View style={spacing.blocks}>
          {picked ? <ChosenBeer beer={{ ...picked, held: 0 }} /> : null}
          <View style={spacing.lines}>
            <BodyText>{t("addForm.signIn.hint")}</BodyText>
            {access.failed ? <BodyText tone="error">{t("session.signInFailed")}</BodyText> : null}
          </View>
          <ActionButton label={t("profile.signIn.action")} onPress={access.onSignIn} busy={access.signingIn} />
        </View>
      </Sheet>
    );
  }

  const submit = picked ? bottles.handleSubmit((values) => onSubmit(picked, values)) : undefined;

  return (
    <Sheet
      title={picked ? t("bottleForm.addTitle") : t("mobileNavigation.addTitle")}
      closeLabel={closeLabel}
      onClose={onClose}
      scroll={Boolean(picked)}
      footer={
        picked ? (
          <View style={spacing.lines}>
            {error?.(() => void submit?.())}
            <ActionButton
              maxFontSizeMultiplier={titleScale.maxFontSizeMultiplier}
              label={bottles.isSubmitting ? t("cellar.add.submitting") : t("cellar.add.submit")}
              busy={bottles.isSubmitting}
              disabled={bottles.invalid}
              onPress={() => void submit?.()}
            />
          </View>
        ) : undefined
      }
    >
      {picked ? (
        <View style={spacing.blocks}>
          <View>
            <ChosenBeer beer={picked} />
            {onChangeBeer ? (
              <View style={styles.change}>
                <TextButton label={t("addForm.change")} onPress={onChangeBeer} />
              </View>
            ) : null}
          </View>
          <BottleFields mode="add" form={bottles} />
        </View>
      ) : (
        <FindBeer query={query} onQueryChange={onQueryChange} onSearch={onSearch} search={search} held={held} onPick={onPick} onSuggest={onSuggest} />
      )}
    </Sheet>
  );
};

const useStyles = createThemedStyles(() => ({
  change: { flexDirection: "row", justifyContent: "flex-end", paddingTop: theme.spacing.small },
}));
