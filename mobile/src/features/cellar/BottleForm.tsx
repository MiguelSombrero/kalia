import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { ActionButton } from "@/components/ActionButton";
import { spacing } from "@/components/metrics";
import { Sheet } from "@/components/Sheet";
import { textStyle, titleScale } from "@/lib/design/fonts";
import { createThemedStyles } from "@/lib/design/themedStyles";

import { BottleFields, NEW_BOTTLE, useBottleForm } from "./BottleFields";
import type { BottleDetails, BottleFormValues } from "./bottleFormSchema";
import type { CellarEntry } from "./types";

type BottleFormProps = { beer: Pick<CellarEntry["beer"], "name" | "brewery">; onCancel: () => void } & (
  | { mode: "add"; onSubmit: (values: BottleFormValues) => void }
  | { mode: "edit"; bottle: BottleDetails; onSubmit: (values: BottleDetails) => void }
);

export const BottleForm = (props: BottleFormProps) => {
  const { beer, mode, onCancel } = props;
  const styles = useStyles();
  const { t } = useTranslation();
  const form = useBottleForm(props.mode === "edit" ? { ...props.bottle, quantity: NEW_BOTTLE.quantity } : NEW_BOTTLE);

  const submit = form.handleSubmit(({ quantity, ...details }) => (props.mode === "add" ? props.onSubmit({ ...details, quantity }) : props.onSubmit(details)));

  return (
    <Sheet
      title={mode === "add" ? t("bottleForm.addTitle") : t("cellar.edit.title")}
      closeLabel={t(`cellar.${mode}.cancel`)}
      onClose={onCancel}
      footer={
        <ActionButton
          maxFontSizeMultiplier={titleScale.maxFontSizeMultiplier}
          label={t(`cellar.${mode}.submit`)}
          disabled={form.isSubmitting || form.invalid}
          onPress={() => void submit()}
        />
      }
    >
      <View style={spacing.blocks}>
        <View>
          <Text style={styles.beer}>{beer.name}</Text>
          <Text style={styles.brewery}>{beer.brewery}</Text>
        </View>
        <BottleFields mode={mode} form={form} />
      </View>
    </Sheet>
  );
};

const useStyles = createThemedStyles((colors) => ({
  beer: { ...textStyle("body", "bold"), color: colors.foreground },
  brewery: { ...textStyle("supporting", "medium"), color: colors["muted-foreground"] },
}));
