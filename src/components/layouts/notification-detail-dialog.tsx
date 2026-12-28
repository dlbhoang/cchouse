"use client";

import dayjs from "dayjs";
import { Cake } from "lucide-react";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { mutate } from "swr";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { leaveRequestRoutes } from "@/constants/routes/leave-request-routes";
import type { ILeaveResponse } from "@/components/features/leave-request/types/leave-response";
import { ELeaveRequestStatus } from "@/components/features/leave-request/types/enum";
import { calculateDuration } from "@/lib/utils";
import { axiosClient } from "@/services/api/api_config";
import type { INotiResponse } from "@/services/api/notifications/INoti";
import RejectModal from "@/components/features/leave-request/reject-modal";
import userAdminApi from "@/services/api/userAdmin/userAdminApi";
import type { IUserAdminResponse } from "@/services/api/userAdmin/IUserAdmin";
import { isBirthdayNotification, notificationPlainText } from "@/services/api/notifications/notification-types";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { getNotificationCategory } from "@/services/api/notifications/notification-types";
import LeaveRequestCreate from "@/components/features/leave-request/create";

type Props = {
  notification: INotiResponse;
  leave?: ILeaveResponse;
  employee?: IUserAdminResponse;
  employeeState?: "loading" | "error";
  onClose: () => void;
};

export default function NotificationDetailDialog({ notification, leave, employee, employeeState, onClose }: Props) {
  const { data: session } = useSession();
  const [submitting, setSubmitting] = useState(false);
  const [resubmitting, setResubmitting] = useState(false);
  const [savedFeedId, customerId] = getNotificationCategory(notification) === "interaction" ? (notification.ReferenceId ?? "").split(",").map(Number) : [];
  const status = leave?.StatusName?.toLowerCase();
  const pending = status === "chờ duyệt";
  const approved = status === "đã duyệt";
  const rejected = status === "từ chối";
  const canceled = !approved && !rejected && !pending && /hủy/i.test(`${notification.Title} ${notification.Description}`);
  const canApprove = [1, 2].includes(session?.user?.RoleId ?? 0) && pending;
  const birthday = isBirthdayNotification(notification);
  const upcomingBirthday = notification.ReferenceId?.endsWith(":tomorrow") ?? false;
  // Backend gửi tiêu đề dạng tổ hợp (NFD) nên phải chuẩn hóa mới khớp.
  const holiday = /nghỉ lễ/i.test(notification.Title.normalize("NFC"));
  // So chỉ chữ và số: tóm tắt backend cắt ra có thể mất emoji, dấu câu hoặc xuống dòng.
  const letters = (value: string) => value.normalize("NFC").replace(/[^\p{L}\p{N}]/gu, "");
  const body = letters(notificationPlainText(notification.Description ?? ""));
  const summary = letters(notification.Summary ?? "");
  const image = !birthday && (notification.Thumbnail?.trim() || (/02\/09|quốc khánh/i.test(notification.Title) ? "/images/notifications/holiday-02-09.png" : ""));
  const birthdayName = notification.Summary?.replace(/^Sinh nhật (hôm nay|ngày mai):\s*/i, "").trim() || "";
  const birthdayParagraphs = notification.Description?.split(/\n\s*\n/).filter(Boolean) ?? [];
  const sampleBirthday = !upcomingBirthday && birthdayName.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() === "le thi mai chi";
  const employeeDetail = (value: string | undefined) => value || (employeeState === "loading" ? "Đang tải..." : employeeState === "error" ? "Không tải được" : "—");
  const leaveDate = (date: Date) => {
    const value = dayjs(date);
    return `${value.day() === 0 ? "Chủ nhật" : `Thứ ${value.day() + 1}`}, ${value.format("DD/MM/YYYY")}`;
  };
  const refresh = () => {
    mutate((key) => typeof key === "string" && (key.startsWith(leaveRequestRoutes.base) || key.startsWith(leaveRequestRoutes.count)));
    mutate(userAdminApi.countUnReadKey);
    onClose();
  };
  const approve = async () => {
    if (!leave?.Id) return;
    try {
      setSubmitting(true);
      await axiosClient.put(leaveRequestRoutes.approve(leave.Id), {
        Id: leave.Id,
        Status: ELeaveRequestStatus.Approved,
        Note: "",
      });
      refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const title = leave
    ? approved ? "👍 Yêu cầu được phê duyệt" : rejected ? "🚫 Yêu cầu bị từ chối" : canceled ? "🖌️ Yêu cầu đã được hủy" : "📝 Yêu cầu nghỉ phép mới"
    : birthday ? (upcomingBirthday ? notification.Title : "🎉Chúc mừng sinh nhật!!!") : holiday ? `🎉 ${notification.Title}` : notification.Title;

  return <>
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent overlayClassName="bg-black/30" className={`${image ? "w-[min(960px,calc(var(--app-vw100)-32px))]" : "w-[min(768px,calc(var(--app-vw100)-32px))]"} max-w-none max-h-[calc(var(--app-vh100)-32px)] overflow-hidden rounded-2xl border-0 p-0 gap-0 shadow-none [&>button]:right-6 [&>button]:top-8 [&>button>svg]:size-6`}>
        <header className="bg-[#f5f5f5] px-6 py-4 min-h-[88px]">
          <div className="flex items-center gap-2 text-xs text-[#a1a1aa]">
            <span className="rounded-[10px] bg-[#e5e5e5] px-2.5 py-0.5 text-[#0a0a0a]">{notification.Id}</span>
            <time>{dayjs(notification.CreatedDate).format("DD/MM/YYYY HH:mm")}</time>
          </div>
          <DialogTitle className="mt-1 text-lg font-bold leading-7 text-[#0a0a0a]">{title}</DialogTitle>
        </header>
        <div className={`${leave ? "min-h-[324px] max-h-[min(340px,calc(55*var(--app-vh)))]" : image ? "max-h-[calc(var(--app-vh100)-120px)]" : "max-h-[min(630px,calc(var(--app-vh100)-120px))]"} overflow-y-auto px-6 py-6 text-base leading-6`}>
          {leave ? (
            <>
              {approved && <div className="rounded-lg bg-[#dcfce7] px-4 py-2 font-medium text-[#17803d]">Xác nhận xét duyệt nghỉ phép thành công trên hệ thống<br />• Người phê duyệt: <strong>{leave.UserApprovedName}</strong></div>}
              {rejected && <div className="rounded-lg bg-[#fef2f2] px-4 py-2 font-medium text-[#dc3e42]">Từ chối yêu cầu nghỉ phép của nhân sự vì: {leave.ApprovedNotes}<br />• Người phê duyệt: <strong>{leave.UserApprovedName}</strong></div>}
              {canceled && <div className="rounded-lg bg-[#f5f5f5] px-4 py-2 font-medium">{notificationPlainText(notification.Description)}</div>}
              {pending && <p>Vui lòng xem xét duyệt phê duyệt trực tiếp trên cổng thông tin quản lý nhân sự trước ngày {dayjs(leave.StartDate).format("DD/MM/YYYY")}</p>}
              <dl className="mt-6 grid grid-cols-[minmax(110px,160px)_minmax(0,1fr)] gap-x-4 gap-y-2.5 max-sm:grid-cols-[105px_minmax(0,1fr)]">
                <dt className="text-right text-[#737373]">Nhân viên:</dt><dd className="font-medium">{leave.UserRequestName}</dd>
                <dt className="text-right text-[#737373]">Chi nhánh:</dt><dd className="font-medium">{employeeDetail(employee?.BranchName)}</dd>
                <dt className="text-right text-[#737373]">Bộ phận:</dt><dd className="font-medium">{employeeDetail(employee?.RoleName)}</dd>
                <dt className="text-right text-[#737373]">Ngày tạo:</dt><dd className="font-medium">{leave.CreatedDate ? dayjs(leave.CreatedDate).format("DD/MM/YYYY HH:mm:ss") : "—"}</dd>
                <dt className="text-right text-[#737373]">Thời gian nghỉ:</dt><dd className="font-medium">{leaveDate(leave.StartDate)} → {leaveDate(leave.EndDate)}</dd>
                <dt className="text-right text-[#737373]">Tổng số ngày nghỉ:</dt><dd className="font-semibold text-[#3c82f6]">{calculateDuration(leave.StartDate, leave.EndDate)} ngày</dd>
                <dt className="text-right text-[#737373]">Lý do:</dt><dd className="font-medium">{leave.RequestNotes}</dd>
              </dl>
            </>
          ) : (
            <div className="space-y-6 whitespace-pre-wrap">
              {birthday && <div className="relative mx-auto aspect-[480/270] w-full max-w-[480px] overflow-hidden rounded-2xl bg-[#155b97]">
                {sampleBirthday && <img src="/images/birthday/figma-birthday-template.png" alt="" className="size-full object-cover" />}
                {!sampleBirthday && <>
                  <div className="absolute inset-y-[8%] right-[2%] flex w-[58%] flex-col items-center justify-center px-2 text-center text-white">
                    <strong className="text-[clamp(12px,2vw,24px)] leading-tight text-[#ffe082]">{upcomingBirthday ? "NGÀY MAI LÀ SINH NHẬT" : "CHÚC MỪNG SINH NHẬT"}</strong>
                    <span className="mt-2 text-[clamp(10px,1.6vw,18px)] font-bold">{birthdayName}</span>
                  </div>
                  <div className="absolute left-[7%] top-[18%] aspect-square w-[33%] overflow-hidden rounded-full border-[3px] border-[#f3cf5e] bg-[#dbeafe]">
                    {notification.Thumbnail ? <img src={notification.Thumbnail} alt="" className="size-full object-cover" /> : <span className="flex size-full items-center justify-center"><Cake className="size-12 text-[#4477a6]" /></span>}
                  </div>
                </>}
              </div>}
              {image && <img src={image} alt="" className="max-h-[calc(var(--app-vh100)-240px)] w-full rounded-2xl object-contain" />}
              {birthday ? <>
                {birthdayParagraphs[0] && <h3 className="font-bold">{birthdayParagraphs[0]}</h3>}
                {birthdayParagraphs.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </> : <>
                {summary && !body.startsWith(summary) && <h3 className="font-bold">{notification.Summary}</h3>}
                {notification.Description && <p>{notificationPlainText(notification.Description)}</p>}
              </>}
              {notification.AttachFiles?.map((file) => <a className="block text-[#0688f0] underline" href={file} key={file} target="_blank" rel="noreferrer">Tệp đính kèm</a>)}
            </div>
          )}
        </div>
        {leave && <footer className="flex justify-end gap-1 bg-white p-6">
          {canApprove && leave.Id && <><span className="[&_button]:h-10 [&_button]:rounded-[10px] [&_button]:bg-[#ef4444] [&_button]:px-4 [&_button]:text-base"><RejectModal id={leave.Id} onSuccess={refresh} disabled={submitting} /></span><Button disabled={submitting} onClick={approve} className="h-10 rounded-[10px] bg-[#0688f0] px-4 text-base">Phê duyệt</Button></>}
          {canceled && leave.UserRequestId === session?.user?.Id && <Button onClick={() => setResubmitting(true)} className="h-10 rounded-[10px] bg-[#0688f0] px-4 text-base">Nộp lại đơn</Button>}
          {!canApprove && <Button variant="outline" onClick={onClose} className="h-10 rounded-[10px] px-4 text-base">Đóng</Button>}
        </footer>}
        {savedFeedId > 0 && <footer className="flex flex-wrap justify-end gap-2 bg-white p-6 pt-0">
          {[1, 2].includes(session?.user?.RoleId ?? 0) && customerId > 0 && <Button asChild variant="outline" className="h-10 rounded-[10px] px-4 text-base"><a href={`${AppRoutes.userWebsite.url}/${customerId}`}>Xem khách hàng</a></Button>}
          <Button asChild className="h-10 rounded-[10px] bg-[#0688f0] px-4 text-base"><a href={`${AppRoutes.feed.url}/${savedFeedId}/detail`}>Xem tin đăng</a></Button>
        </footer>}
      </DialogContent>
    </Dialog>
    {resubmitting && <LeaveRequestCreate isOpen onClose={() => { setResubmitting(false); onClose(); }} />}
  </>;
}
