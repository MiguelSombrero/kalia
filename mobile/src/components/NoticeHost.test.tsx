import { act, render, screen } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";

import { theme } from "@/lib/design/theme.generated";
import { clearNotice, showNotice } from "@/lib/notice/store";
import { MODES, systemIs } from "@/testing/colorMode";
import { expectScalesWithText } from "@/testing/expectScalesWithText";

import { NoticeHost } from "./NoticeHost";

const MESSAGE = "Lisätty 2 pulloa: Tammitynnyrissä Kypsytetty Joulun Mustaherukkaimperiumstout.";

afterEach(async () => {
  await act(async () => clearNotice());
  jest.restoreAllMocks();
});

describe("NoticeHost", () => {
  it("shows nothing until there is something to say", async () => {
    await render(<NoticeHost />);

    expect(screen.queryByTestId("notice")).toBeNull();
  });

  it.each(MODES)("writes the message in ink beside a success mark that assistive technology skips, in %s", async (mode) => {
    systemIs(mode);
    await render(<NoticeHost />);

    await act(async () => showNotice(MESSAGE));

    expect(screen.getByText(MESSAGE)).toHaveStyle({ color: theme.colors[mode].foreground });
    expect(screen.getByTestId("notice-mark", { includeHiddenElements: true })).toHaveStyle({ backgroundColor: theme.colors[mode].success });
    expect(screen.queryByTestId("notice-mark")).toBeNull();
    expectScalesWithText();
  });

  it("is announced once even with two hosts mounted", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    announce.mockClear();
    await render(
      <>
        <NoticeHost />
        <NoticeHost />
      </>,
    );

    await act(async () => showNotice(MESSAGE));

    expect(screen.getAllByText(MESSAGE)).toHaveLength(2);
    expect(announce).toHaveBeenCalledTimes(1);
  });
});
