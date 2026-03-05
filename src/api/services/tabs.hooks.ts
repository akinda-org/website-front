import { useMutation } from "@tanstack/react-query";
import { trackTabAccess } from "./tabs.api";
import type { TabType } from "./tabs.type";

export const useTrackTabAccess = () => {
  return useMutation({
    mutationFn: ({ tabType, symbol }: { tabType: TabType; symbol: string }) =>
      trackTabAccess(tabType, symbol),
  });
};
