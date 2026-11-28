import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { formMessageKey } from "@/lib/i18n/translationKey";

import { bottleFormSchema, type BottleFormValues } from "./bottleFormSchema";
import { dayAsDate, localToday } from "./bottles";
import { ContainerPicker } from "./ContainerPicker";
import { DateField } from "./DateField";
import { QuantityStepper } from "./QuantityStepper";

type DateName = "brewedDate" | "bestBeforeDate";

export const NEW_BOTTLE: BottleFormValues = { containerType: "BOTTLE", brewedDate: null, bestBeforeDate: null, quantity: 1 };

export const useBottleForm = (initial: BottleFormValues = NEW_BOTTLE) => {
  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BottleFormValues>({ resolver: zodResolver(bottleFormSchema), defaultValues: initial });
  const values = useWatch({ control }) as BottleFormValues;
  return { values, errors, isSubmitting, invalid: Object.keys(errors).length > 0, handleSubmit, setValue, trigger, reset };
};

type BottleFieldsProps = { mode: "add" | "edit"; form: ReturnType<typeof useBottleForm> };

export const BottleFields = ({ mode, form }: BottleFieldsProps) => {
  const { t } = useTranslation();
  const [openDate, setOpenDate] = useState<DateName | null>(null);
  const { values, errors, setValue, trigger } = form;

  const dateField = (name: DateName, label: string, maximumDate?: Date) => {
    const message = errors[name]?.message;
    return (
      <DateField
        label={label}
        value={values[name]}
        maximumDate={maximumDate}
        error={message ? t(formMessageKey(message)) : undefined}
        open={openDate === name}
        onOpenChange={(open) => setOpenDate(open ? name : null)}
        onChange={(value) => {
          setValue(name, value);
          void trigger();
        }}
      />
    );
  };

  return (
    <>
      <ContainerPicker label={t(`cellar.${mode}.containerType`)} value={values.containerType} onChange={(container) => setValue("containerType", container)} />
      {mode === "add" ? <QuantityStepper value={values.quantity} onChange={(quantity) => setValue("quantity", quantity)} /> : null}
      <View>
        {dateField("brewedDate", t(`cellar.${mode}.brewedDate`), dayAsDate(localToday()))}
        {dateField("bestBeforeDate", t(`cellar.${mode}.bestBeforeDate`))}
      </View>
    </>
  );
};
