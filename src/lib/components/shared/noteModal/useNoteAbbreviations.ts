import useSWR from "swr";

import lookupApi from "@/services/api/lookupApi";

/** Danh sách từ viết tắt bị chặn trong ghi chú, lấy từ backend một lần rồi dùng lại. */
export const useNoteAbbreviations = () =>
  useSWR("note-abbreviations", async () => (await lookupApi.getNoteAbbreviations()).data, {
    revalidateIfStale: false,
  }).data;
