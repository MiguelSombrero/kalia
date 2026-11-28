import { AccessibilityInfo } from "react-native";

import { clearNotice, NOTICE_MS, showNotice, useNotice } from "./store";

let announce: jest.SpyInstance;

beforeEach(() => {
  jest.useFakeTimers();
  announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
});

afterEach(() => {
  clearNotice();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("showNotice", () => {
  it("says the message once and takes it away by itself", () => {
    showNotice("Added 2 bottles of Tervaleijona.");

    expect(announce).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(NOTICE_MS - 1);
    expect(useNotice.getState().message).toBe("Added 2 bottles of Tervaleijona.");
    jest.advanceTimersByTime(1);
    expect(useNotice.getState().message).toBe("");
  });

  it("gives a newer message its own full time", () => {
    showNotice("first");
    jest.advanceTimersByTime(NOTICE_MS - 1);
    showNotice("second");
    jest.advanceTimersByTime(NOTICE_MS - 1);

    expect(useNotice.getState().message).toBe("second");
  });
});
