import { httpFailure } from "@kalia/api";
import { addBottles as generatedAddBottles, listEntries, readHoldings } from "@kalia/api/generated/cellar/cellar";

import type { AddBottleRequest, CellarEntry } from "./types";

export const readCellar = async (): Promise<CellarEntry[]> => {
  const response = await listEntries();
  if (response.status !== 200) {
    throw httpFailure("Cellar read", response);
  }
  return response.data;
};

/** What the user holds of one beer; the app never reads the whole cellar to answer it. */
export const readHeld = async (beerId: string): Promise<number> => {
  const response = await readHoldings({ beerIds: [beerId] });
  if (response.status !== 200) {
    throw httpFailure("Cellar holdings", response);
  }
  return response.data.held.find((held) => held.beerId === beerId)?.quantity ?? 0;
};

export type AddOutcome =
  | { kind: "added"; count: number }
  | { kind: "cellarFull"; limit: number; remaining: number }
  | { kind: "conflict" }
  | { kind: "beerGone" };

/** A `409`, a `404` and a `422` are answers the form shows, not failures: nothing was added in any of them. */
export const addBottles = async (request: AddBottleRequest): Promise<AddOutcome> => {
  const response = await generatedAddBottles(request, { answers: [404, 409, 422] });
  switch (response.status) {
    case 201:
      return { kind: "added", count: response.data.length };
    case 422:
      return { kind: "cellarFull", limit: response.data.limit, remaining: response.data.remaining };
    case 409:
      return { kind: "conflict" };
    case 404:
      return { kind: "beerGone" };
    default:
      throw httpFailure("Adding bottles", response);
  }
};
