import { useMutation, useQueryClient } from "@tanstack/react-query";

import { addBottles } from "../api";
import type { AddBottleRequest } from "../types";

/** Every read of the cellar and of what is held shares this prefix, so one invalidation reads them all again. */
export const CELLAR_QUERIES = ["cellar"] as const;

export const useAddBottles = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: AddBottleRequest) => addBottles(request),
    onSuccess: (outcome) => {
      if (outcome.kind === "added" || outcome.kind === "conflict") void queryClient.invalidateQueries({ queryKey: CELLAR_QUERIES });
    },
  });
};
