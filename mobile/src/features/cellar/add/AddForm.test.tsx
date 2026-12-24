import { act, fireEvent, screen, within } from "@testing-library/react-native";
import type { ComponentProps } from "react";
import { AccessibilityInfo } from "react-native";

import { TextButton as Button } from "@/components/TextButton";
import { atLargestFontScale } from "@/testing/atLargestFontScale";
import { expectAccessibleStructure } from "@/testing/expectAccessibleStructure";
import { expectScalesWithText } from "@/testing/expectScalesWithText";
import { renderWithLocale } from "@/testing/renderWithLocale";

import { AddForm } from "./AddForm";
import type { AddableBeer } from "./model";

jest.mock("@react-native-community/datetimepicker", () => jest.requireActual("@/testing/datePickerMock").datePickerMock);

const beerOf = (over: Partial<AddableBeer> = {}): AddableBeer => ({ id: "b-1", name: "Tervaleijona", brewery: "Pöllönkorpi", style: "Baltic Porter", abv: 7.2, pending: false, held: 0, ...over });

const HELD = beerOf({ held: 6 });
const PENDING = beerOf({ id: "b-2", name: "Kellarin Savusahti", brewery: "Oma Panimo", style: "Sahti", abv: 8, pending: true });
const LONG = beerOf({
  id: "b-3",
  name: "Tammitynnyrissä Kypsytetty Joulun Mustaherukkaimperiumstout",
  brewery: "Saimaan Juomatehtaan Pienpanimo-osakeyhtiö",
  style: "Imperial Stout",
  abv: 11.5,
  held: 2,
});

type Props = ComponentProps<typeof AddForm>;

const handlers = () => ({
  onQueryChange: jest.fn(),
  onSearch: jest.fn(),
  onPick: jest.fn(),
  onChangeBeer: jest.fn(),
  onSuggest: jest.fn(),
  onSubmit: jest.fn(),
  onClose: jest.fn(),
});

const renderForm = async (over: Partial<Props> = {}, locale: "en" | "fi" = "en") => {
  const spies = handlers();
  const props: Props = { access: { signedIn: true }, query: "", search: { status: "idle" }, held: [], picked: null, ...spies, ...over };
  await renderWithLocale(<AddForm {...props} />, locale);
  return { ...spies, props };
};

const press = (name: string) => fireEvent.press(screen.getByRole("button", { name }));

afterEach(() => jest.restoreAllMocks());

describe("AddForm before anything is typed", () => {
  it.each([
    ["en", "Add a beer", "Search by beer name", "Close", "Search the catalog by the beer's name."],
    ["fi", "Lisää olut", "Hae oluen nimellä", "Sulje", "Hae olutta sen nimellä."],
  ] as const)("names the beer field and the way out, with a hint when nothing is held, in %s", async (locale, title, field, close, hint) => {
    const { onClose } = await renderForm({}, locale);

    expect(screen.getByRole("heading", { name: title })).toBeOnTheScreen();
    expect(screen.getByRole("searchbox", { name: field })).toBeOnTheScreen();
    expect(screen.getByText(hint)).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Add" })).toBeNull();
    expectAccessibleStructure();

    await press(close);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("lists the beers held, each saying how many, and picks one", async () => {
    const { onPick } = await renderForm({ held: [HELD] });

    expect(screen.getByRole("heading", { name: "In your cellar" })).toBeOnTheScreen();
    await press("Tervaleijona, Pöllönkorpi, Baltic Porter, 7.2 %, 6 in your cellar");

    expect(onPick).toHaveBeenCalledWith(HELD);
  });

  it("sends the typed text and the keyboard's search key to its owner", async () => {
    const { onQueryChange, onSearch } = await renderForm();
    const field = screen.getByRole("searchbox", { name: "Search by beer name" });

    await fireEvent.changeText(field, "terva");
    await fireEvent(field, "submitEditing");

    expect(onQueryChange).toHaveBeenCalledWith("terva");
    expect(onSearch).toHaveBeenCalledTimes(1);
  });
});

describe("AddForm searching", () => {
  it("shows a result, a pending one marked as waiting for review, and the way on to a suggestion", async () => {
    const { onPick, onSuggest } = await renderForm({ query: "sahti ", search: { status: "found", beers: [PENDING] }, held: [HELD] });

    expect(screen.queryByRole("heading", { name: "In your cellar" })).toBeNull();
    await press("Kellarin Savusahti, Oma Panimo, Sahti, 8 %, Waiting for review");
    await press("Add “sahti” as a new beer");

    expect(onPick).toHaveBeenCalledWith(PENDING);
    expect(onSuggest).toHaveBeenCalledWith("sahti");
    expectAccessibleStructure();
  });

  it("says when nothing matches, announces it, and goes on to suggesting the beer", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
    const { onSuggest } = await renderForm({ query: "kotikalja", search: { status: "found", beers: [] } });

    expect(screen.getByText("No beer matches “kotikalja”.")).toBeOnTheScreen();
    expect(announce).toHaveBeenCalledWith("No beer matches “kotikalja”.");
    await press("Add “kotikalja” as a new beer");

    expect(onSuggest).toHaveBeenCalledWith("kotikalja");
  });

  it("shows that it is searching, with neither results nor an offer to suggest yet", async () => {
    await renderForm({ query: "terva", search: { status: "searching" }, held: [HELD] });

    expect(screen.getByText("Searching…")).toBeOnTheScreen();
    expect(screen.queryByTestId("beer-result")).toBeNull();
    expect(screen.queryByRole("button", { name: "Add “terva” as a new beer" })).toBeNull();
  });

  it("offers to try a failed search again", async () => {
    const onRetry = jest.fn();
    await renderForm({ query: "terva", search: { status: "failed", error: new Error("down"), onRetry } });

    expect(screen.getByText("Couldn't search the catalog.")).toBeOnTheScreen();
    await press("Try again");

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("asks for more results only when told there are more", async () => {
    const onShowMore = jest.fn();
    await renderForm({ query: "terva", search: { status: "found", beers: [HELD], onShowMore } });

    await press("Show more");

    expect(onShowMore).toHaveBeenCalledTimes(1);
  });
});

describe("AddForm with a beer chosen", () => {
  it("opens filled in, as from a beer's page, with the bottle fields and a way to change the beer", async () => {
    const { onChangeBeer, onSubmit } = await renderForm({ picked: HELD });

    expect(screen.getByRole("heading", { name: "Add bottles" })).toBeOnTheScreen();
    const chosen = within(screen.getByTestId("chosen-beer"));
    expect(chosen.getByText("Tervaleijona")).toBeOnTheScreen();
    expect(chosen.getByText("6 in your cellar")).toBeOnTheScreen();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.getByRole("button", { name: "Bottle" })).toBeSelected();
    expectAccessibleStructure();

    await press("Change beer");
    await press("One more");
    await press("Add");

    expect(onChangeBeer).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(HELD, { containerType: "BOTTLE", brewedDate: null, bestBeforeDate: null, quantity: 2 });
  });

  it("offers no way to change the beer when its owner gives none", async () => {
    await renderForm({ picked: HELD, onChangeBeer: undefined });

    expect(screen.queryByRole("button", { name: "Change beer" })).toBeNull();
  });

  it("shows its owner's problem above Add, and a retry the owner is given sends the form's values again", async () => {
    const { onSubmit } = await renderForm({ picked: HELD, error: (retry) => <Button label="Retry the add" onPress={retry} /> });

    await press("One more");
    await press("Retry the add");

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(HELD, { containerType: "BOTTLE", brewedDate: null, bestBeforeDate: null, quantity: 2 });
  });

  it("says a chosen beer of one's own is waiting for review", async () => {
    await renderForm({ picked: PENDING });

    expect(within(screen.getByTestId("chosen-beer")).getByText("Waiting for review")).toBeOnTheScreen();
  });

  it("waits for the add, and sends one for a double press", async () => {
    let finish = () => undefined as void;
    const onSubmit = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    await renderForm({ picked: HELD, onSubmit });

    await press("Add");
    await fireEvent.press(screen.getByRole("button", { name: "Adding…" }));

    expect(screen.getByRole("button", { name: "Adding…" })).toBeDisabled();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    await act(async () => finish());
    expect(screen.getByRole("button", { name: "Add" })).toBeEnabled();
  });
});

describe("AddForm signed out", () => {
  it.each([
    ["en", "Sign in to add bottles", "Your cellar keeps track of the bottles you own.", "Sign in"],
    ["fi", "Kirjaudu sisään lisätäksesi pulloja", "Kellari pitää kirjaa pulloistasi.", "Kirjaudu sisään"],
  ] as const)("asks to sign in before anything else in %s", async (locale, title, hint, action) => {
    const onSignIn = jest.fn();
    await renderForm({ access: { signedIn: false, onSignIn, signingIn: false, failed: false }, held: [HELD] }, locale);

    expect(screen.getByRole("heading", { name: title })).toBeOnTheScreen();
    expect(screen.getByText(hint)).toBeOnTheScreen();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.queryByTestId("beer-result")).toBeNull();
    expectAccessibleStructure();
    await press(action);

    expect(onSignIn).toHaveBeenCalledTimes(1);
  });

  it("keeps the beer from a beer's page in view, without a count of an unknown cellar, and says a failure", async () => {
    await renderForm({ access: { signedIn: false, onSignIn: jest.fn(), signingIn: false, failed: true }, picked: HELD });

    expect(within(screen.getByTestId("chosen-beer")).getByText("Tervaleijona")).toBeOnTheScreen();
    expect(screen.queryByText("6 in your cellar")).toBeNull();
    expect(screen.getByText("Sign-in didn't work. Try again.")).toBeOnTheScreen();
  });
});

describe("AddForm at the largest text size", () => {
  it.each(["en", "fi"] as const)("reads a long Finnish beer and brewery name in full, stacked, in %s", async (locale) => {
    atLargestFontScale();
    await renderForm({ held: [LONG] }, locale);

    expect(screen.getByText(LONG.name)).toBeOnTheScreen();
    expect(screen.getByText(`${LONG.brewery} · ${LONG.style}`)).toBeOnTheScreen();
    expect(screen.getByTestId("beer-result")).toHaveStyle({ flexDirection: "column" });
    expectScalesWithText();
  });

  it("stacks the chosen beer's strength under its names", async () => {
    atLargestFontScale();
    await renderForm({ picked: LONG });

    expect(screen.getByText(LONG.name)).toBeOnTheScreen();
    expect(screen.getByTestId("chosen-beer")).toHaveStyle({ flexDirection: "column" });
    expectScalesWithText();
  });
});
