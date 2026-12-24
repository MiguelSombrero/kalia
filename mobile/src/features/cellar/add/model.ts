import type { CellarEntry } from "../types";

export type AddableBeer = {
  id: string;
  name: string;
  brewery: string;
  style: string;
  abv: number;
  pending: boolean;
  held: number;
};

export type AddSearch =
  | { status: "idle" }
  | { status: "searching" }
  | { status: "failed"; error: unknown; onRetry: () => void }
  | { status: "found"; beers: AddableBeer[]; onShowMore?: () => void; loadingMore?: boolean };

export const heldBeers = (entries: CellarEntry[], locale: string): AddableBeer[] =>
  entries
    .filter((entry) => !entry.withdrawn)
    .map((entry) => ({ ...entry.beer, pending: false, held: entry.quantity }))
    .sort((a, b) => a.name.localeCompare(b.name, locale, { sensitivity: "base" }));

export type AddProblem = { kind: "conflict" } | { kind: "beerGone" } | { kind: "cellarFull"; limit: number; remaining: number } | { kind: "failed"; error: unknown };
