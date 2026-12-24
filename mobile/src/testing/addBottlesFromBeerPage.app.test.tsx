import { registerTransport, type Transport } from "@kalia/api";
import { act, fireEvent, screen, within } from "@testing-library/react-native";
import { router } from "expo-router";

import { clearNotice } from "@/lib/notice/store";

import { beer, BEER_ID, renderAppRoute, serveApi } from "./appRoutes.app";
import { fakeTokenStore } from "./fakeTokenStore";

jest.mock("@react-native-community/datetimepicker", () => jest.requireActual("@/testing/datePickerMock").datePickerMock);

type Init = { method?: string; body?: string } | undefined;
type Reply = { status: number; data: unknown; headers: Headers };

const transport = jest.fn();
const reply = (status: number, data: unknown): Reply => ({ status, data, headers: new Headers() });
const signedIn = { status: "signedIn" } as const;

let held = 3;
let addAnswer: () => Promise<Reply> = async () => reply(201, [{ id: "n1" }, { id: "n2" }, { id: "n3" }]);
let beerOverrides: Record<string, unknown> = {};

const isAdd = (url: string, init: Init) => url === "/api/v1/cellar/bottles" && init?.method === "POST";
const adds = () => transport.mock.calls.filter(([url, init]) => isAdd(url as string, init as Init));
const reads = (path: string) => transport.mock.calls.filter(([url]) => url === path || (url as string).startsWith(`${path}?`));

beforeEach(() => {
  held = 3;
  addAnswer = async () => reply(201, [{ id: "n1" }, { id: "n2" }, { id: "n3" }]);
  beerOverrides = {};
  transport.mockReset();
  serveApi(transport);
  const base = transport.getMockImplementation() as (url: string, init?: Init) => Promise<Reply>;
  transport.mockImplementation(async (url: string, init?: Init) => {
    if (isAdd(url, init)) return addAnswer();
    if (url.startsWith("/api/v1/cellar/holdings")) return reply(200, { held: [{ beerId: BEER_ID, quantity: held }], totalBeers: 1, totalBottles: held });
    if (url === `/api/v1/beers/${BEER_ID}`) return reply(200, beer(BEER_ID, "Pale Ale", beerOverrides));
    return base(url, init);
  });
  registerTransport(transport as unknown as Transport);
});

afterEach(() => {
  clearNotice();
  jest.restoreAllMocks();
});

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole("button", { name }));
const openForm = async (options: Parameters<typeof renderAppRoute>[1] = { auth: signedIn }) => {
  await renderAppRoute(`/beers/${BEER_ID}`, options);
  await screen.findByRole("button", { name: "Add bottles of Pale Ale" });
  await press("Add bottles of Pale Ale");
  return screen.findByRole("heading", { name: /^(Add bottles|Sign in to add bottles)$/ });
};

describe("adding bottles from a beer's page", () => {
  it("says what is held on the page and opens the form with that beer filled in", async () => {
    await renderAppRoute(`/beers/${BEER_ID}`, { auth: signedIn });

    expect(await screen.findByText("3 in your cellar")).toBeOnTheScreen();
    await press("Add bottles of Pale Ale");

    expect(await screen.findByRole("heading", { name: "Add bottles" })).toBeOnTheScreen();
    expect(within(screen.getByTestId("chosen-beer")).getByText("Pale Ale")).toBeOnTheScreen();
    expect(within(screen.getByTestId("chosen-beer")).getByText("3 in your cellar")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Change beer" })).toBeNull();
    expect(reads("/api/v1/cellar/holdings")).toHaveLength(1);
  });

  it("sends the chosen container, dates and quantity once, returns to the page with a notice, and reads the cellar and what is held again", async () => {
    await renderAppRoute("/cellar", { auth: signedIn });
    await screen.findByRole("button", { name: /^Aamunkoi Hefeweizen,/ });
    await act(async () => router.push(`/beers/${BEER_ID}`));
    await screen.findByText("3 in your cellar");
    await press("Add bottles of Pale Ale");
    await screen.findByRole("heading", { name: "Add bottles" });
    held = 6;

    await press("Can");
    await press("One more");
    await press("One more");
    await fireEvent.press(screen.getByRole("button", { name: /^Brewed \(optional\): / }));
    await fireEvent(screen.getByTestId("date-picker"), "valueChange", {}, new Date(2025, 4, 12, 12));
    await press("Done: Brewed (optional)");
    await press("Add");

    expect(await screen.findByText("Added 3 bottles of Pale Ale.")).toBeOnTheScreen();
    expect(screen.queryByRole("heading", { name: "Add bottles" })).toBeNull();
    expect(adds()).toHaveLength(1);
    expect(JSON.parse((adds()[0]![1] as { body: string }).body)).toEqual({ beerId: BEER_ID, containerType: "CAN", quantity: 3, brewedDate: "2025-05-12" });
    expect(await screen.findByText("6 in your cellar")).toBeOnTheScreen();
    expect(reads("/api/v1/cellar")).toHaveLength(2);
  });

  it("sends one request for a double tap", async () => {
    let settle: (answer: Reply) => void = () => undefined;
    addAnswer = () => new Promise<Reply>((resolve) => (settle = resolve));
    await openForm();

    await press("Add");
    expect(await screen.findByRole("button", { name: "Adding…" })).toBeDisabled();
    await press("Adding…");
    await act(async () => settle(reply(201, [{ id: "n1" }])));

    expect(adds()).toHaveLength(1);
    expect(await screen.findByText("Added 1 bottle of Pale Ale.")).toBeOnTheScreen();
  });

  it("keeps the form open on a 409 with its message and repeats the add only when told to", async () => {
    addAnswer = async () => reply(409, { title: "Conflict" });
    await openForm();

    await press("Add");

    expect(await screen.findByText("Your cellar was changed somewhere else at the same moment, so nothing was saved. Try again.")).toBeOnTheScreen();
    expect(screen.getByRole("heading", { name: "Add bottles" })).toBeOnTheScreen();
    expect(adds()).toHaveLength(1);

    addAnswer = async () => reply(201, [{ id: "n1" }]);
    await press("Try again");

    expect(await screen.findByText("Added 1 bottle of Pale Ale.")).toBeOnTheScreen();
    expect(adds()).toHaveLength(2);
  });

  it("shows a 404 as the beer being gone, with nothing to repeat", async () => {
    addAnswer = async () => reply(404, { title: "Not found" });
    await openForm();

    await press("Add");

    expect(await screen.findByText("This beer is no longer in the catalog, so nothing was added.")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    expect(screen.getByRole("heading", { name: "Add bottles" })).toBeOnTheScreen();
  });

  it.each([
    [5, "A cellar holds 2000 bottles at most, and only 5 more fit. Nothing was added."],
    [1, "A cellar holds 2000 bottles at most, and only 1 more fits. Nothing was added."],
    [0, "A cellar holds 2000 bottles at most, and yours is full. Nothing was added."],
  ])("names how many bottles still fit when an add passes the cellar's limit (%i left)", async (remaining, message) => {
    addAnswer = async () => reply(422, { title: "Cellar full", limit: 2000, remaining });
    await openForm();

    await press("Add");

    expect(await screen.findByText(message)).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it("says so, and offers another try, when the server fails", async () => {
    addAnswer = async () => reply(500, { title: "Server error" });
    await openForm();

    await press("Add");

    expect(await screen.findByText("Could not add to your cellar. Please try again.")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Try again" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Add" })).toBeEnabled();
  });

  it("offers the action on a contributor's own pending beer, marked as waiting for review, and takes bottles", async () => {
    beerOverrides = { status: "PENDING" };
    await openForm();

    expect(within(screen.getByTestId("chosen-beer")).getByText("Waiting for review")).toBeOnTheScreen();
    await press("Add");

    expect(await screen.findByText("Added 3 bottles of Pale Ale.")).toBeOnTheScreen();
    expect(JSON.parse((adds()[0]![1] as { body: string }).body).beerId).toBe(BEER_ID);
  });

  it("offers a signed-out visitor sign-in from the sheet, showing the beer, and the form once they are in", async () => {
    const store = fakeTokenStore({ status: "signedOut", expired: false });
    await openForm({ store });

    expect(screen.getByRole("heading", { name: "Sign in to add bottles" })).toBeOnTheScreen();
    expect(within(screen.getByTestId("chosen-beer")).getByText("Pale Ale")).toBeOnTheScreen();
    expect(reads("/api/v1/cellar/holdings")).toHaveLength(0);
    await press("Sign in");
    expect(store.signIn).toHaveBeenCalledWith("en");
    await act(async () => store.set({ status: "signedIn" }));

    expect(await screen.findByRole("heading", { name: "Add bottles" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Add" })).toBeEnabled();
  });
});
