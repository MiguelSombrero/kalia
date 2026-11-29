import { entryOf } from "@/testing/cellarEntries";

import { heldBeers } from "./model";

describe("heldBeers", () => {
  it("lists the held beers in name order, with how many bottles, leaving out a withdrawn one", () => {
    const entries = [
      entryOf({ id: "1", name: "Östersund Stout", bestBefore: [undefined] }),
      entryOf({ id: "2", name: "Amber", bestBefore: [undefined, undefined] }),
      entryOf({ id: "3", name: "Bock", withdrawn: true }),
      entryOf({ id: "4", name: "Zwickel" }),
    ];

    const held = heldBeers(entries, "fi");

    expect(held.map((beer) => beer.name)).toEqual(["Amber", "Zwickel", "Östersund Stout"]);
    expect(held[0]).toEqual({ id: "beer-2", name: "Amber", brewery: "Brewery 2", style: "IPA", abv: 5, pending: false, held: 2 });
  });
});
