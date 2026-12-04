export type {
  BeerDetailsDto as BeerDetails,
  BeerSummaryDto as BeerSummary,
  PageDtoBeerSummaryDto as BeerPage,
  PageDtoBreweryDto as BreweryPage,
} from "@kalia/api/generated/models";

/** What another feature needs of a beer to offer its own action on the page: the page offers it, never imports it. */
export type BeerOnPage = { id: string; name: string; brewery: string; style: string; abv: number; pending: boolean };
