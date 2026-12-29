import { StateCreator } from "zustand";

import { NotiBase } from "@/lib/components/shared/NotiBase";
import { IPropCompare } from "@/lib/interfaces/Property/IPropCompare";

import { isComparablePrice } from "./price-range";

/** Danh sách so sánh của một loại: căn hộ hoặc nhà phố. */
export const compareItems = (list: IPropCompare[], isUnit = false) =>
  list.filter((x) => Boolean(x.IsUnit) === isUnit);

type State = {
  listCompare: IPropCompare[];
  visible: boolean;
};

type Action = {
  toggleCompare: (item: IPropCompare) => void;
  reset: (isUnit?: boolean) => void;
  closeCompare: () => void;
};

export type ICompareSlice = State & Action;

export const CompareSlice: StateCreator<ICompareSlice> = (set, get) => ({
  listCompare: [],
  visible: false,
  toggleCompare: (item) => {
    const all = get().listCompare;
    const current = compareItems(all, item.IsUnit);
    if (current.some((x) => x.Id === item.Id)) {
      const listCompare = all.filter((x) => x.Id !== item.Id || Boolean(x.IsUnit) !== Boolean(item.IsUnit));
      set({
        listCompare,
        visible: compareItems(listCompare, item.IsUnit).length > 0,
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
      set({ listCompare: [...all, item], visible: true });
      NotiBase("success", "Lưu thành công!");
    }
  },
  reset: (isUnit = false) => set({ listCompare: compareItems(get().listCompare, !isUnit), visible: false }),
  closeCompare: () => set({ visible: false }),
});
