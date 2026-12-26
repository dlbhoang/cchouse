'use client';

import dayjs from 'dayjs';
import { X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AppRoutes } from '@/lib/core/configs/appRoutes';
import type { INotiUserResponse } from '@/services/api/notifications/INoti';
import notiApi from '@/services/api/notifications/notiApi';
import {
  BIRTHDAY_NOTIFICATION_PREFIX,
  isBirthdayNotification,
  notificationPlainText,
} from '@/services/api/notifications/notification-types';
import { loadUnreadOnLoad } from '@/services/api/notifications/unread-on-load';
import userAdminApi from '@/services/api/userAdmin/userAdminApi';

type Props = { userId: number | string; roleId?: number };

const birthdayRunKey = 'cchouse-birthday-notifications-last-run';

function birthdayDateForYear(value: string | undefined, year: number) {
  if (!value) return undefined;
  const birthDate = dayjs(value);
  if (!birthDate.isValid()) return undefined;

  // In non-leap years, observe a February 29 birthday on February 28.
  if (birthDate.month() === 1 && birthDate.date() === 29 && !isLeapYear(year)) {
    return `${year}-02-28`;
  }
  return `${year}-${birthDate.format('MM-DD')}`;
}

function isLeapYear(year: number) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export default function NewNotificationPopup({ userId, roleId }: Props) {
  const [notification, setNotification] = useState<INotiUserResponse>();
  const checkedRef = useRef(false);

  useEffect(() => {
    if (!userId || checkedRef.current) return;
    checkedRef.current = true;
    let popupDelay: number | undefined;

    const loadNewNotification = async () => {
      try {
        // The frontend has no server-side scheduler. An admin session runs the
        // daily birthday check when the app is opened, then targets all active staff.
        if ([1, 2].includes(Number(roleId))) {
          const today = dayjs();
          const runKey = `${birthdayRunKey}:${today.format('YYYY-MM-DD')}`;
          if (window.localStorage.getItem(birthdayRunKey) !== runKey) {
            const pageSize = 500;
            const employeesResponse = await userAdminApi.get({
              Status: 1,
              pageIndex: 1,
              pageSize,
            });
            const employees = [...(employeesResponse.data ?? [])];
            const totalPages = Math.ceil(
              (employeesResponse.totalRow ?? employees.length) / pageSize
            );
            const remainingPages = await Promise.all(
              Array.from({ length: Math.max(totalPages - 1, 0) }, (_, index) =>
                userAdminApi.get({
                  Status: 1,
                  pageIndex: index + 2,
                  pageSize,
                })
              )
            );
            for (const page of remainingPages) {
              employees.push(...(page.data ?? []));
            }
            const recipients = employees
              .map((employee) => Number(employee.Id))
              .filter((id) => Number.isFinite(id) && id > 0);
            const tomorrow = today.add(1, 'day');
            const notifications = employees.flatMap((employee) => {
              const id = Number(employee.Id);
              if (!id || !employee.DateOfBirth) return [];

              const isToday =
                birthdayDateForYear(
                  employee.DateOfBirth?.toString(),
                  today.year()
                ) === today.format('YYYY-MM-DD');
              const isTomorrow =
                birthdayDateForYear(
                  employee.DateOfBirth?.toString(),
                  tomorrow.year()
                ) === tomorrow.format('YYYY-MM-DD');
              if (!isToday && !isTomorrow) return [];

              const employeeLabel = [
                employee.Name,
                employee.RoleName,
                employee.BranchName,
              ]
                .filter(Boolean)
                .join(' - ');
              const title = isToday
                ? '🎉 Chúc mừng sinh nhật!!!'
                : '🎂 Ngày mai là sinh nhật nhân viên';
              const description = isToday
                ? `Chúc mừng sinh nhật ${employeeLabel}!\n\nHôm nay là một ngày đặc biệt. Công ty xin gửi đến bạn những lời chúc tốt đẹp nhất. Chúc bạn luôn mạnh khỏe, hạnh phúc, thành công và có thật nhiều niềm vui trong cuộc sống!`
                : `Ngày mai là sinh nhật ${employeeLabel}. Hãy cùng chuẩn bị lời chúc tốt đẹp gửi đến đồng nghiệp nhé!`;

              return [
                {
                  Id: 0,
                  Title: title,
                  Summary: isToday
                    ? `Sinh nhật hôm nay: ${employee.Name}`
                    : `Sinh nhật ngày mai: ${employee.Name}`,
                  Description: description,
                  Thumbnail:
                    typeof employee.Avatar === 'string' ? employee.Avatar : '',
                  ReferenceId: `${BIRTHDAY_NOTIFICATION_PREFIX}${today.format('YYYY-MM-DD')}:${id}:${isToday ? 'today' : 'tomorrow'}`,
                  ReferenceType: 2,
                  SendToUsers: recipients,
                },
              ];
            });

            await Promise.all(
              notifications.map((notification) => notiApi.add(notification))
            );
            window.localStorage.setItem(birthdayRunKey, runKey);
          }
        }

        const response = await loadUnreadOnLoad(userId);
        const unread = response.data ?? [];
        const hasUnreadBirthday = unread.some((item) =>
          isBirthdayNotification(item.Notification)
        );
        const sorted = [...unread]
          .filter((item) => !isBirthdayNotification(item.Notification))
          .sort((a, b) => b.Notification.Id - a.Notification.Id);
        if (sorted[0]) {
          if (hasUnreadBirthday) {
            // Let the dedicated birthday dialog complete before showing a second popup.
            popupDelay = window.setTimeout(
              () => setNotification(sorted[0]),
              5200
            );
          } else {
            setNotification(sorted[0]);
          }
        }
      } catch {
        // The regular notification bell remains available if this request fails.
        // Still start the shared request so the birthday popup is not left waiting.
        void loadUnreadOnLoad(userId).catch(() => {});
      }
    };

    void loadNewNotification();
    return () => {
      if (popupDelay !== undefined) window.clearTimeout(popupDelay);
    };
  }, [roleId, userId]);

  useEffect(() => {
    if (!notification) return;
    const timeout = window.setTimeout(() => setNotification(undefined), 5000);
    return () => window.clearTimeout(timeout);
  }, [notification]);

  if (!notification) return null;

  const item = notification.Notification;
  const title =
    /nghỉ lễ/i.test(item.Title.normalize("NFC")) && !item.Title.trimStart().startsWith('🎉')
      ? `🎉 ${item.Title}`
      : item.Title;
  const notificationCode = item.Code ?? `NB-KD-${String(item.Id).padStart(2, '0')}`;
  const close = () => setNotification(undefined);

  return (
    <aside
      aria-label="Thông báo mới"
      className="fixed right-4 top-[94px] z-[100] max-md:z-40 min-h-[192px] w-[384px] max-w-[calc(var(--app-vw100)-32px)] overflow-hidden rounded-2xl bg-white text-[#0a0a0a] max-sm:top-20"
      role="status"
    >
      <Link
        href={`${AppRoutes.notifications.url}/${item.Id}`}
        onClick={close}
        className="block text-current outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0688f0]"
      >
        <div className="min-h-[88px] bg-[#f5f5f5] px-5 pb-5 pt-3 pr-12">
          <div className="mb-1 flex items-center gap-2 text-xs leading-4">
            <span className="rounded-[10px] bg-[#e5e5e5] px-2.5 py-0.5 text-[#0a0a0a]">
              {notificationCode}
            </span>
            <time className="text-[#a1a1aa]">
              {dayjs(item.CreatedDate).format('DD/MM/YYYY HH:mm')}
            </time>
          </div>
          <p className="flex items-center text-lg font-bold leading-7">
            {title}
          </p>
        </div>
        <div className="min-h-[104px] px-4 py-4">
          <p className="line-clamp-3 max-h-[72px] overflow-hidden text-base leading-6">
            {notificationPlainText(item.Description)}
          </p>
        </div>
      </Link>
      <button
        type="button"
        onClick={close}
        aria-label="Đóng thông báo"
        className="absolute right-4 top-4 rounded-sm p-1 text-[#0a0a0a] outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-[#0688f0]"
      >
        <X className="size-6" aria-hidden="true" />
      </button>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#0a0a0a]"
      />
    </aside>
  );
}
