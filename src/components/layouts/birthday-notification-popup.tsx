'use client';

import { Cake, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { INotiUserResponse } from '@/services/api/notifications/INoti';
import { isBirthdayNotification } from '@/services/api/notifications/notification-types';
import { waitUnreadOnLoad } from '@/services/api/notifications/unread-on-load';

type Props = { userId: number | string };

// Each birthday notice (ReferenceId is per person and day) shows once per
// browser: auto-closing or pressing X both count as seen.
const seenStorageKey = (userId: number | string) => `cchouse-birthday-popup-seen:${userId}`;
const AUTO_CLOSE_MS = 3000;

function readSeen(userId: number | string): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(seenStorageKey(userId)) ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function markSeen(userId: number | string, key: string) {
  try {
    const seen = readSeen(userId).filter((item) => item !== key);
    window.localStorage.setItem(seenStorageKey(userId), JSON.stringify([...seen, key].slice(-200)));
  } catch {
    // Storage may be blocked; the popup then just shows once per page load.
  }
}

const popupKey = (item: INotiUserResponse) =>
  item.Notification.ReferenceId || String(item.Notification.Id);

export default function BirthdayNotificationPopup({ userId }: Props) {
  const [queue, setQueue] = useState<INotiUserResponse[]>([]);
  const checkedRef = useRef(false);
  const notification = queue[0];

  useEffect(() => {
    if (!userId || checkedRef.current) return;
    checkedRef.current = true;

    void waitUnreadOnLoad(userId)
      .then((response) => {
        const seen = new Set(readSeen(userId));
        setQueue(
          (response.data ?? [])
            .filter((item) => isBirthdayNotification(item.Notification) && !seen.has(popupKey(item)))
            .sort((a, b) => b.Notification.Id - a.Notification.Id),
        );
      })
      .catch(() => {
        // The notification center remains available if this optional popup fails.
      });
  }, [userId]);

  useEffect(() => {
    if (!notification) return;
    markSeen(userId, popupKey(notification));
    const timer = window.setTimeout(() => setQueue((items) => items.slice(1)), AUTO_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [notification, userId]);

  if (!notification) return null;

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
    /(?:Chúc mừng sinh nhật|Ngày mai là sinh nhật)\s+([^\n.!?]+)/i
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
  const bannerTitle = isUpcoming ? 'NGÀY MAI LÀ SINH NHẬT' : 'CHÚC MỪNG SINH NHẬT';
  const detailsTitle = `${isUpcoming ? '🎉 Ngày mai là sinh nhật' : '🎉 Chúc mừng sinh nhật'}${employeeName ? ` ${employeeName}` : ''}${employeeRole ? ` - ${employeeRole}` : ''}`;
  const detailsWish = wish || (isUpcoming
    ? 'Ngày mai là sinh nhật đồng nghiệp. C.C.House cùng gửi lời chúc tốt đẹp và chuẩn bị một ngày thật vui nhé!'
    : 'Hôm nay là một ngày đặc biệt! C.C.House gửi những lời chúc tốt đẹp nhất đến bạn. Chúc bạn tuổi mới thật nhiều niềm vui, hạnh phúc, sức khỏe và thành công rực rỡ trong sự nghiệp. Cảm ơn bạn đã luôn đồng hành cùng công ty.');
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
        className="static m-0 block max-h-[calc(90*var(--app-vh))] max-w-full overflow-y-auto rounded-xl border-0 bg-white p-4 shadow-[0_16px_48px_rgba(15,23,42,.24)] max-sm:p-3"
      >
        <div className="relative aspect-[256/143] w-full overflow-hidden">
          <Image
            src="/images/birthday/figma-birthday-template.png"
            alt=""
            fill
            priority
            unoptimized
            sizes="(max-width: 800px) 100vw, 768px"
            className="object-cover"
          />

          {!isFigmaSample && (
            <>
              <div className="absolute bottom-[8%] left-[40%] right-[2%] top-[8%] flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_48%_0%,#2977ae_0%,#155b97_42%,#123f7c_100%)] px-[2.5%] text-center text-white">
                <p className="text-[clamp(6px,1.15vw,10px)] font-bold uppercase tracking-[0.18em] text-[#ffe08a]">
                  {isUpcoming ? 'C.C.HOUSE • THÔNG BÁO' : 'C.C.HOUSE'}
                </p>
                <h2 className="mt-[1%] text-[clamp(13px,3.5vw,29px)] font-black leading-[1.02] text-[#ffe082] [text-shadow:0_2px_5px_rgba(0,0,0,.6)]">
                  {bannerTitle}
                </h2>
                {employeeName && (
                  <p className="mt-[1.5%] max-w-full truncate text-[clamp(11px,2.75vw,23px)] font-extrabold leading-tight text-white [text-shadow:0_2px_4px_rgba(0,0,0,.65)]">
                    {employeeName ? `EM: ${employeeName}` : ''}
                  </p>
                )}
                {employeeRole && (
                  <p className="mt-[.5%] max-w-full truncate text-[clamp(6px,1.35vw,11px)] font-bold uppercase leading-tight text-[#fff1ba]">
                    {employeeRole}
                  </p>
                )}
                <p className="mt-[2%] line-clamp-3 max-w-full text-[clamp(6px,1.45vw,12px)] font-semibold leading-[1.25] text-white [text-shadow:0_1px_3px_rgba(0,0,0,.8)]">
                  {detailsWish}
                  {!isUpcoming && <span className="mt-[1%] block text-[#ffe69a]">Trân trọng, Ban Lãnh Đạo &amp; Đồng Nghiệp</span>}
                </p>
              </div>

              <div className="absolute left-[7.1%] top-[18%] aspect-square w-[33%] overflow-hidden rounded-full border-[3px] border-[#f3cf5e] bg-[radial-gradient(circle,#f8fbff,#9eb8d5)] shadow-[0_0_13px_rgba(255,207,73,.8)]">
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

          <button
            type="button"
            aria-label="Đóng thông báo sinh nhật"
            onClick={() => setQueue((items) => items.slice(1))}
            className="absolute right-1 top-1 z-20 rounded-full bg-white/90 p-1.5 text-neutral-700 shadow-md transition hover:bg-white max-sm:p-1"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
        <div className="px-2 pb-2 pt-4 text-[#262626] max-sm:px-1 max-sm:pt-3">
          <h2 className="text-sm font-semibold leading-6 sm:text-base">{detailsTitle}</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-neutral-700 max-sm:text-[13px] max-sm:leading-5">
            {detailsWish}
          </p>
        </div>
      </dialog>
    </div>
  );
}
