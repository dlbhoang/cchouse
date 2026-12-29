"use client";

import dayjs from "dayjs";
import { Calendar } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import holidayApi from "@/services/api/holidayApi";

// Đóng thường: ẩn trong phiên trình duyệt này. Tích "Không hiển thị lại hôm nay": ẩn đến hết ngày.
const storageKey = (userId: number | string) => `cchouse-holiday-notice:${userId}`;

const DateBlock = ({ label, date }: { label: string; date: dayjs.Dayjs }) => (
  <div className="min-w-0 flex-1 text-center">
    <p className="text-[#737373]">{label}</p>
    <p className="text-lg font-bold leading-7">{date.format("DD/MM/YYYY")}</p>
    <p className="text-[#737373]">{date.day() === 0 ? "Chủ nhật" : `Thứ ${date.day() + 1}`}</p>
  </div>
);

const todayKey = (id: number) => `${id}:${dayjs().format("YYYY-MM-DD")}`;

function isDismissed(key: string, id: number) {
  try {
    return localStorage.getItem(key) === todayKey(id) || sessionStorage.getItem(key) === String(id);
  } catch {
    // Trình duyệt chặn bộ nhớ: popup hiện mỗi lần tải trang.
    return false;
  }
}

export default function HolidayNoticePopup({ userId, onDone }: { userId: number | string; onDone: () => void }) {
  const { data, isLoading } = holidayApi.useNotice();
  const notice = data?.data;
  const [hideToday, setHideToday] = useState(false);
  const [closed, setClosed] = useState(false);

  const key = storageKey(userId);
  const visible = !!notice && !closed && !isDismissed(key, notice.Id);

  useEffect(() => {
    if (!isLoading && !visible) onDone();
  }, [isLoading, visible, onDone]);

  if (!notice || !visible) return null;

  const close = () => {
    setClosed(true);
    try {
      sessionStorage.setItem(key, String(notice.Id));
      if (hideToday) localStorage.setItem(key, todayKey(notice.Id));
    } catch {
      // Như isDismissed.
    }
  };

  const start = dayjs(notice.StartDate);
  const back = dayjs(notice.EndDate).add(1, "day");
  const days = String(back.diff(start, "day")).padStart(2, "0");
  const notes = (notice.Content ?? "").split("\n").map((line) => line.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);
  const contact = [notice.ContactName, notice.ContactPhone].filter(Boolean).join(" - ");

  return (
    <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
      <DialogContent
        overlayClassName="bg-black/30"
        onInteractOutside={(event) => event.preventDefault()}
        className="flex max-h-[calc(var(--app-vh100)-32px)] w-[min(768px,calc(var(--app-vw100)-32px))] max-w-none flex-col gap-0 overflow-hidden rounded-2xl border-0 bg-white p-0 text-base leading-6 text-[#0a0a0a] shadow-none sm:rounded-2xl [&>button]:right-6 [&>button]:top-5 [&>button]:text-white [&>button]:opacity-100 [&>button>svg]:size-6"
      >
        <header className="flex shrink-0 items-center gap-4 bg-[#2463eb] py-4 pl-6 pr-16 text-white max-sm:gap-3 max-sm:pl-4">
          <Calendar className="size-8 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <strong className="text-lg leading-7 max-sm:text-base">THÔNG BÁO LỊCH NGHỈ LỄ</strong>
        </header>
        <div className="flex min-h-0 flex-col gap-6 overflow-y-auto px-10 py-8 max-sm:px-4 max-sm:py-6">
          <DialogTitle className="text-center text-2xl font-bold uppercase leading-8 tracking-normal text-[#1c4ed8]">{notice.Name}</DialogTitle>
          <DialogDescription className="text-base text-[#0a0a0a]">Kính gửi toàn thể nhân viên, Công ty xin thông báo lịch nghỉ lễ như sau:</DialogDescription>
          <div className="flex items-center gap-4 rounded-2xl bg-[#eff6ff] px-6 py-6 max-sm:flex-col max-sm:gap-3 max-sm:py-4">
            <DateBlock label="Nghỉ từ" date={start} />
            <span className="shrink-0 rounded-full border border-[#2463eb] bg-white px-6 py-1 font-bold text-[#1c4ed8]">{days} ngày</span>
            <DateBlock label="Đi làm lại" date={back} />
          </div>
          <div>
            {notes.length > 0 && (
              <>
                <p className="font-bold">Lưu ý:</p>
                <ul className="list-disc pl-6">
                  {notes.map((note) => <li key={note}>{note}</li>)}
                </ul>
              </>
            )}
            {contact && <p><span className="text-[#737373]">Liên hệ khẩn cấp:</span> <b>{contact}</b></p>}
          </div>
          <p className="font-medium italic">Chúc toàn thể nhân viên có kỳ nghỉ lễ vui vẻ bên gia đình!</p>
        </div>
        <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-[#e5e5e5] px-6 py-6 max-sm:px-4 max-sm:py-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[#737373]">
            <input type="checkbox" className="size-5 accent-[#0688f0]" checked={hideToday} onChange={(event) => setHideToday(event.target.checked)} />
            Không hiển thị lại hôm nay
          </label>
          <Button type="button" onClick={close} className="h-10 rounded-[10px] bg-[#0688f0] px-4 text-base">Đã hiểu</Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
