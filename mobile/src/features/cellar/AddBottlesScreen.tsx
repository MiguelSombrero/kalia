import { Redirect, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "@/lib/auth/AuthProvider";
import { showNotice } from "@/lib/notice/store";

import { AddForm } from "./add/AddForm";
import { AddProblem } from "./add/AddProblem";
import { type AddableBeer, type AddProblem as AddProblemData, type AddSearch } from "./add/model";
import type { BottleFormValues } from "./bottleFormSchema";
import { useAddBottles } from "./hooks/useAddBottles";
import { useAddTarget } from "./store";

const NOT_SEARCHING: AddSearch = { status: "idle" };
const NO_BEERS: AddableBeer[] = [];
const nothing = () => undefined;

export const AddBottlesScreen = () => {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { state, signIn } = useAuth();
  const beer = useAddTarget((target) => target.beer);
  const add = useAddBottles();
  const [problem, setProblem] = useState<AddProblemData | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [signInFailed, setSignInFailed] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  if (!beer) return <Redirect href="/catalog" />;

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/catalog");
  };
  const startSignIn = async () => {
    setSigningIn(true);
    setSignInFailed(false);
    try {
      const result = await signIn(i18n.language);
      if (mounted.current && result === "failed") setSignInFailed(true);
    } finally {
      if (mounted.current) setSigningIn(false);
    }
  };
  const submit = async (picked: AddableBeer, values: BottleFormValues) => {
    setProblem(null);
    try {
      const outcome = await add.mutateAsync({
        beerId: picked.id,
        containerType: values.containerType,
        quantity: values.quantity,
        ...(values.brewedDate ? { brewedDate: values.brewedDate } : {}),
        ...(values.bestBeforeDate ? { bestBeforeDate: values.bestBeforeDate } : {}),
      });
      if (outcome.kind !== "added") return mounted.current ? setProblem(outcome) : undefined;
      showNotice(t("addForm.added", { count: outcome.count, beer: picked.name }));
      close();
    } catch (error) {
      if (mounted.current) setProblem({ kind: "failed", error });
    }
  };

  return (
    <AddForm
      access={state.status === "signedIn" ? { signedIn: true } : { signedIn: false, onSignIn: () => void startSignIn(), signingIn, failed: signInFailed }}
      query=""
      onQueryChange={nothing}
      onSearch={nothing}
      search={NOT_SEARCHING}
      held={NO_BEERS}
      picked={beer}
      onPick={nothing}
      onSuggest={nothing}
      onSubmit={submit}
      onClose={close}
      error={problem ? (retry) => <AddProblem problem={problem} onRetry={retry} /> : undefined}
    />
  );
};
