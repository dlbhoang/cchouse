'use client';

import dayjs from 'dayjs';
import { Cake, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { INotiUserResponse } from '@/services/api/notifications/INoti';
import { isBirthdayNotification } from '@/services/api/notifications/notification-types';
import { waitUnreadOnLoad } from '@/services/api/notifications/unread-on-load';

type Props = { userId: number | string; onDone: () => void };

// Each birthday notice (ReferenceId is per person and day) shows once per
// browser: auto-closing counts as seen, and pressing X closes and marks all of them.
const seenStorageKey = (userId: number | string) => `cchouse-birthday-popup-seen:${userId}`;
const AUTO_CLOSE_MS = 3000;
const SIGNATURE = 'Trân trọng, Ban Lãnh Đạo & Đồng Nghiệp';

function readSeen(userId: number | string): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(seenStorageKey(userId)) ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function markSeen(userId: number | string, keys: string[]) {
  try {
    const seen = readSeen(userId).filter((item) => !keys.includes(item));
    window.localStorage.setItem(seenStorageKey(userId), JSON.stringify([...seen, ...keys].slice(-200)));
  } catch {
    // Storage may be blocked; the popup then just shows once per page load.
  }
}

const popupKey = (item: INotiUserResponse) =>
  item.Notification.ReferenceId || String(item.Notification.Id);

export default function BirthdayNotificationPopup({ userId, onDone }: Props) {
  const [items, setItems] = useState<INotiUserResponse[]>();
  const [index, setIndex] = useState(0);
  const checkedRef = useRef(false);
  const notification = items?.[index];

  useEffect(() => {
    if (!userId || checkedRef.current) return;
    checkedRef.current = true;

    void waitUnreadOnLoad(userId)
      .then((response) => {
        const seen = new Set(readSeen(userId));
        setItems(
          (response.data ?? [])
            .filter(
              (item) =>
                isBirthdayNotification(item.Notification) &&
                // "Hôm nay", "ngày mai" chỉ đúng trong ngày tạo; lời chúc cũ vẫn còn trong chuông.
                dayjs(item.Notification.CreatedDate).isSame(dayjs(), 'day') &&
                !seen.has(popupKey(item)),
            )
            .sort((a, b) => b.Notification.Id - a.Notification.Id),
        );
      })
      .catch(() => {
        // The notification center remains available if this optional popup fails.
        setItems([]);
      });
  }, [userId]);

  useEffect(() => {
    if (items && !notification) onDone();
  }, [items, notification, onDone]);

  useEffect(() => {
    if (!notification) return;
    markSeen(userId, [popupKey(notification)]);
    const timer = window.setTimeout(() => setIndex((current) => current + 1), AUTO_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [notification, userId]);

  if (!items || !notification) return null;

  const closeAll = () => {
    markSeen(userId, items.map(popupKey));
    setIndex(items.length);
  };

  const item = notification.Notification;
  const isUpcoming = item.ReferenceId?.endsWith(':tomorrow') ?? false;
  const cleanBirthdayLabel = (value: string) => value
    .replace(/^🎉?\s*/i, '')
    .replace(/^Sinh nhật\s+(?:hôm nay|ngày mai)[:\s-]*/i, '')
    .replace(/^Chúc mừng sinh nhật[:\s-]*/i, '')
    .replace(/^Ngày mai là sinh nhật[:\s-]*/i, '')
    .replace(/^(?:TEST\s+)?SINH NHẬT(?:\s+(?:HÔM NAY|NGÀY MAI))?[:\s-]*/i, '')
    .trim();
  const summaryName = cleanBirthdayLabel(item.Summary ?? '');
  const titleName = cleanBirthdayLabel(item.Title ?? '');
  const testEmployeeName = item.Description?.match(
    /sinh nhật thử nghiệm cho\s+([^\n.!?]+)/i,
  )?.[1]?.trim();
  const descriptionLabel = item.Description?.match(
    /(?:Chúc mừng sinh nhật|Ngày mai là sinh nhật)\s+(.+?)(?=[!?\n]|\.\s|\.?$)/i
  )?.[1]?.trim();
  const descriptionParts = descriptionLabel
    ?.split(/\s+-\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const employeeName = cleanBirthdayLabel(testEmployeeName ?? '') || summaryName ||
    cleanBirthdayLabel(descriptionParts?.[0] ?? '') || titleName;
  const employeeRole = descriptionParts?.slice(1).join(' · ') ?? '';
  const descriptionLines = (item.Description ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const descriptionBody = descriptionLines.length > 1
    ? descriptionLines.slice(1).join('\n\n')
    : (descriptionLines[0] ?? '').replace(
        /^🎉?\s*(?:chúc mừng sinh nhật|ngày mai là sinh nhật)[^.!?\n]*(?:[.!?]\s*)?/i,
        '',
      );
  const technicalTestDescription = /(thử nghiệm|không thay đổi ngày sinh|tự ẩn sau|\btest\b)/i.test(
    item.Description ?? '',
  );
  const wish = technicalTestDescription ? '' : descriptionBody.trim();
  const avatar = item.Thumbnail?.trim();
  const normalizedEmployeeName = employeeName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi');
  const isFigmaSample =
    !isUpcoming && normalizedEmployeeName === 'le thi mai chi';
  const detailsTitle = `${isUpcoming ? '🎉 Ngày mai là sinh nhật' : '🎉 Chúc mừng sinh nhật'}${employeeName ? ` ${employeeName}` : ''}${employeeRole ? ` - ${employeeRole}` : ''}`;
  const detailsWish = wish || (isUpcoming
    ? 'Ngày mai là sinh nhật đồng nghiệp. C.C.House cùng gửi lời chúc tốt đẹp và chuẩn bị một ngày thật vui nhé!'
    : 'Chúc bạn tuổi mới thật nhiều niềm vui, hạnh phúc và thành công rực rỡ trong sự nghiệp cùng công ty!');
  const popupWidth = {
    width: 'min(768px, calc(var(--app-vw100) - 2rem), calc((var(--app-vh100) - 2rem) * 1.7902))',
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 max-sm:p-3">
      <dialog
        open
        aria-label="Thông báo sinh nhật"
        aria-modal="true"
        style={popupWidth}
        className="relative m-0 block max-w-full border-0 bg-transparent p-0"
      >
        <div className="relative aspect-[256/143] w-full overflow-hidden rounded-xl shadow-[0_16px_48px_rgba(15,23,42,.24)] max-sm:rounded-b-none">
          <Image
            src={isFigmaSample ? '/images/birthday/figma-birthday-template.png' : '/images/birthday/birthday-template-blank.webp'}
            alt=""
            fill
            priority
            unoptimized
            sizes="(max-width: 800px) 100vw, 768px"
            className="object-cover"
          />

          {!isFigmaSample && (
            <>
              <div className="absolute bottom-[9%] left-[42.5%] right-[7%] top-[16%] flex flex-col items-center justify-center text-center text-white">
                <h2 className="bg-gradient-to-b from-[#fff6cf] via-[#ffe07a] to-[#e2a52b] bg-clip-text text-[clamp(15px,5.2vw,40px)] font-black leading-[1.15] text-transparent [filter:drop-shadow(0_2px_3px_rgba(0,0,0,.55))]">
                  {isUpcoming ? <>NGÀY MAI LÀ<br />SINH NHẬT</> : <>CHÚC MỪNG<br />SINH NHẬT</>}
                </h2>
                {employeeName && (
                  <p className="mt-[2.5%] line-clamp-2 max-w-full font-serif text-[clamp(11px,3.4vw,26px)] font-bold uppercase leading-tight text-[#fff3d6] [text-shadow:0_2px_4px_rgba(0,0,0,.65)]">
                    Em: {employeeName}
                  </p>
                )}
                {employeeRole && (
                  <p className="mt-[1.5%] line-clamp-2 max-w-full text-[clamp(6px,1.7vw,13px)] font-bold uppercase leading-tight">
                    {employeeRole}
                  </p>
                )}
                <span aria-hidden="true" className="mt-[3%] h-px w-3/5 bg-gradient-to-r from-transparent via-[#ffd66b] to-transparent" />
                {/* Điện thoại: chữ trên ảnh quá nhỏ, lời chúc nằm ở khung bên dưới. */}
                <p className="mt-[3%] line-clamp-4 max-w-full text-sm font-semibold leading-5 [text-shadow:0_1px_3px_rgba(0,0,0,.8)] max-sm:hidden">
                  {detailsWish}
                </p>
                {!isUpcoming && (
                  <p className="text-sm font-semibold leading-5 [text-shadow:0_1px_3px_rgba(0,0,0,.8)] max-sm:hidden">{SIGNATURE}</p>
                )}
              </div>

              <div className="absolute left-[7.7%] top-[21.5%] aspect-square w-[31%] overflow-hidden rounded-full border-[3px] border-[#f3cf5e] bg-[radial-gradient(circle,#f8fbff,#9eb8d5)] shadow-[0_0_13px_rgba(255,207,73,.8)]">
                {avatar ? (
                  <Image
                    src={avatar}
                    alt={employeeName ? `Ảnh ${employeeName}` : 'Ảnh nhân viên'}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="250px"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-[#4477a6]">
                    <Cake className="size-[38%]" aria-hidden="true" />
                  </span>
                )}
              </div>
            </>
          )}

        </div>
        {items.length > 1 && (
          <span className="absolute left-3 top-3 z-20 rounded-full bg-black/50 px-2.5 py-0.5 text-xs font-semibold text-white">
            {index + 1}/{items.length}
          </span>
        )}
        <button
          type="button"
          aria-label="Đóng thông báo sinh nhật"
          onClick={closeAll}
          className="absolute -right-3 -top-3 z-20 rounded-full bg-white p-2 text-neutral-700 shadow-md transition hover:bg-neutral-100"
        >
          <X size={18} aria-hidden="true" />
        </button>
        <div className="max-h-[calc(40*var(--app-vh))] overflow-y-auto rounded-b-xl bg-white p-4 text-[#262626] sm:hidden">
          <h2 className="text-sm font-semibold leading-6">{detailsTitle}</h2>
          <p className="mt-2 whitespace-pre-line text-[13px] leading-5 text-neutral-700">{detailsWish}</p>
          {!isUpcoming && <p className="mt-2 text-[13px] font-medium leading-5">{SIGNATURE}</p>}
        </div>
      </dialog>
    </div>
  );
}
