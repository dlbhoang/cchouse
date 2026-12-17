import dayjs from 'dayjs';
import { StateCreator } from 'zustand';
import utilsApi from '@/services/api/utilsApi';

type State = {
  dateFilter: string;
};

type Action = {
  getCountOld: () => Promise<void>;
};

export type ICountOldSlice = State & Action;

let countOldPromise: Promise<void> | undefined;

export const CountOldSlice: StateCreator<ICountOldSlice> = (set, get) => ({
  dateFilter: '',
  getCountOld: () => {
    if (countOldPromise) return countOldPromise;

    countOldPromise = (async () => {
      const result = await utilsApi.getConfig();
      set({
        dateFilter: dayjs()
          .add(-1 * result.data.DateForCountOldProp, 'day')
          .format('YYYY-MM-DD'),
      });
    })().finally(() => {
      countOldPromise = undefined;
    });

    return countOldPromise;
  },
});
