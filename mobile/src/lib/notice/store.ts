import { AccessibilityInfo } from "react-native";
import { create } from "zustand";

export const NOTICE_MS = 5000;

type NoticeStore = { message: string };

export const useNotice = create<NoticeStore>(() => ({ message: "" }));

let expiry: ReturnType<typeof setTimeout> | undefined;

export const clearNotice = () => {
  clearTimeout(expiry);
  useNotice.setState({ message: "" });
};

// Announced here, not in NoticeHost: more than one host can be mounted (NoticeHost.test.tsx).
export const showNotice = (message: string) => {
  clearNotice();
  useNotice.setState({ message });
  AccessibilityInfo.announceForAccessibility(message);
  expiry = setTimeout(clearNotice, NOTICE_MS);
};
