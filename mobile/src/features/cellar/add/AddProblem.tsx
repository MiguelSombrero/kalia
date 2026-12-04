import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ErrorReference } from "@/components/ErrorReference";
import { spacing } from "@/components/metrics";
import { TextButton } from "@/components/TextButton";

import { FieldError } from "../FieldError";
import type { AddProblem as AddProblemData } from "./model";

type AddProblemProps = { problem: AddProblemData; onRetry: () => void };

/** Says why nothing was added. A retry is offered where sending the same thing again can work. */
export const AddProblem = ({ problem, onRetry }: AddProblemProps) => {
  const { t } = useTranslation();
  const retry = <TextButton label={t("error.retry")} onPress={onRetry} />;
  switch (problem.kind) {
    case "conflict":
      return (
        <View style={spacing.tight}>
          <FieldError message={t("addForm.problem.conflict")} />
          {retry}
        </View>
      );
    case "beerGone":
      return <FieldError message={t("addForm.problem.beerGone")} />;
    case "cellarFull":
      return <FieldError message={t("cellar.add.error.cellarFull", { limit: problem.limit, count: problem.remaining })} />;
    case "failed":
      return (
        <View style={spacing.tight}>
          <FieldError message={t("cellar.add.error.failed")} />
          <ErrorReference error={problem.error} />
          {retry}
        </View>
      );
  }
};
