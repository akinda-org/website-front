import { useSyncExternalStore } from "react";
import { isIOSDevice } from "../utils/platform";

const NATIVE_EVENT = "nativePushToken";
const listeners = new Set<() => void>();

const subscribe = (onStoreChange: () => void) => {
  listeners.add(onStoreChange);
  if (typeof window !== "undefined") {
    window.addEventListener(NATIVE_EVENT, onStoreChange);
  }
  return () => {
    listeners.delete(onStoreChange);
    if (typeof window !== "undefined") {
      window.removeEventListener(NATIVE_EVENT, onStoreChange);
    }
  };
};

const getSnapshot = () => isIOSDevice();
const getServerSnapshot = () => false;

export const useIsIOS = (): boolean =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
