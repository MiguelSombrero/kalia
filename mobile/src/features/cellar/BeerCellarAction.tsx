import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ActionButton } from "@/components/ActionButton";
import { BodyText } from "@/components/BodyText";
import { spacing } from "@/components/metrics";
import { useAuth } from "@/lib/auth/AuthProvider";

import type { AddableBeer } from "./add/model";
import { useHeld } from "./hooks/useHeld";
import { useAddTarget } from "./store";

type BeerCellarActionProps = { beer: Omit<AddableBeer, "held"> };

/** What the user holds of a beer and the way to add more of it, for a page of the beer that another feature owns. */
export const BeerCellarAction = ({ beer }: BeerCellarActionProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { state } = useAuth();
  const held = useHeld(beer.id, state.status === "signedIn").data ?? 0;
  const open = useAddTarget((target) => target.open);
  const add = () => {
    open({ ...beer, held });
    router.push("/add-bottles-sheet");
  };

  return (
    <View style={spacing.tight}>
      {held > 0 ? <BodyText>{t("catalog.inCellar", { count: held })}</BodyText> : null}
      <ActionButton label={t("addForm.addBottlesOf", { beer: beer.name })} onPress={add} />
    </View>
  );
};
