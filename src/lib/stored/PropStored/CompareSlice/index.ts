import { StateCreator } from "zustand";

import { NotiBase } from "@/lib/components/shared/NotiBase";
import { IPropCompare } from "@/lib/interfaces/Property/IPropCompare";

import { isComparablePrice } from "./price-range";

type State = {
  listCompare: IPropCompare[];
  visible: boolean;
};

type Action = {
  toggleCompare: (item: IPropCompare) => void;
  reset: () => void;
  closeCompare: () => void;
};

export type ICompareSlice = State & Action;

export const CompareSlice: StateCreator<ICompareSlice> = (set, get) => ({
  listCompare: [],
  visible: false,
  toggleCompare: (item) => {
    const current = get().listCompare;
    if (current.some((x) => x.Id === item.Id)) {
      const listCompare = current.filter((x) => x.Id !== item.Id);
      set({
        listCompare,
        visible: listCompare.length > 0,
      });
      NotiBase("success", "Bỏ lưu so sánh thành công!");
    } else if (current.length > 4) {
      NotiBase("error", "So sánh tối đa 5 BĐS");
      set({
        visible: true,
      });
    } else if (
      !isComparablePrice(
        item.PriceVnd ?? 0,
        current.flatMap((x) => (x.PriceVnd === undefined ? [] : [x.PriceVnd])),
      )
    ) {
      NotiBase("error", "Chỉ so sánh các BĐS có giá chênh lệch trong khoảng ±10%");
      set({
        visible: true,
      });
    } else {
      set({ listCompare: [...current, item], visible: true });
      NotiBase("success", "Lưu thành công!");
    }
  },
  reset: () => set({ listCompare: [], visible: false }),
  closeCompare: () => set({ visible: false }),
});
