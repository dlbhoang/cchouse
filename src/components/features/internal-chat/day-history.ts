"use client";
import { useEffect, useState } from "react";

const END_HOUR = 18; // hết giờ làm việc

/** Mốc 18:00 gần nhất đã qua: lịch sử lưu trước mốc này là của ngày làm việc cũ. */
export function lastCutoff(now = new Date()) {
  const cut = new Date(now);
  cut.setHours(END_HOUR, 0, 0, 0);
  if (now < cut) cut.setDate(cut.getDate() - 1);
  return cut.getTime();
}

type Saved<T> = { at: number; items: T[] };

const load = <T,>(key: string): T[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as Saved<T> | null;
    if (saved && saved.at >= lastCutoff()) return saved.items;
    localStorage.removeItem(key); // hết ngày làm việc: xoá hẳn khỏi máy
    return [];
  } catch {
    return [];
  }
};

/** Lịch sử hỏi lưu trong trình duyệt (không lên server), tự xóa sau 18:00 mỗi ngày. */
export function useDayHistory<T>(key: string) {
  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    setItems(load<T>(key));
    // Tab mở qua 18:00 cũng phải xóa.
    const timer = setInterval(() => {
      if (Number(JSON.parse(localStorage.getItem(key) ?? "null")?.at ?? Infinity) < lastCutoff()) {
        localStorage.removeItem(key);
        setItems([]);
      }
    }, 60_000);
    return () => clearInterval(timer);
  }, [key]);

  const update = (fn: (prev: T[]) => T[]) =>
    setItems((prev) => {
      const next = fn(prev);
      // Giữ mốc của câu hỏi đầu tiên, để câu 17:59 không sống sang hôm sau nhờ câu 18:01.
      const at = prev.length ? Number(JSON.parse(localStorage.getItem(key) ?? "null")?.at) || Date.now() : Date.now();
      localStorage.setItem(key, JSON.stringify({ at, items: next } satisfies Saved<T>));
      return next;
    });

  return [items, update] as const;
}
