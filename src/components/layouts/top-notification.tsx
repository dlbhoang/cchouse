"use client";

import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChartNoAxesCombined,
  CheckCheck,
  CircleCheckBig,
  CircleMinus,
  CircleX,
  FilePenLine,
  FileWarning,
  FileX2,
  FolderInput,
  GraduationCap,
  Hand,
  Handshake,
  Heart,
  Megaphone,
  PartyPopper,
  ShieldAlert,
  Unlink,
  UserRoundX,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { mutate } from "swr";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { leaveRequestRoutes } from "@/constants/routes/leave-request-routes";
import { formatTimeAgo } from "@/lib/core/utils/myFormat";
import type { IApiResponse } from "@/lib/interfaces/base/IResponseBase";
import { axiosClient } from "@/services/api/api_config";
import type { ILeaveResponse } from "@/components/features/leave-request/types/leave-response";
import type { INotiOpts, INotiResponse, INotiUserResponse } from "@/services/api/notifications/INoti";
import notiApi from "@/services/api/notifications/notiApi";
import { getNotificationCategory, notificationPlainText } from "@/services/api/notifications/notification-types";
import userAdminApi from "@/services/api/userAdmin/userAdminApi";
import type { IUserAdminResponse } from "@/services/api/userAdmin/IUserAdmin";
import type { IFeedResponse } from "@/services/api/feed/IFeed";
import feedApi from "@/services/api/feed/feedApi";
import FeedModalPreview from "@/lib/components/admin/feed/modal/preview";
import { isBirthdayNotification } from "@/services/api/notifications/notification-types";
import type { IReportSpamResponse } from "@/services/api/reportSpam/IReportSpam";
import reportSpamApi from "@/services/api/reportSpam/reportSpamApi";
import NotificationDetailDialog from "./notification-detail-dialog";
import ReportNotificationDialog from "./report-notification-dialog";

type InternalCategory = "all" | "review" | "leave" | "activity" | "warning";
type Category = InternalCategory | "interaction" | "suggestion";

const internalCategories: readonly [InternalCategory, string][] = [
  ["all", "Tất cả"],
  ["review", "Kiểm duyệt"],
  ["leave", "Nghỉ phép"],
  ["activity", "Hoạt động"],
  ["warning", "Cảnh báo"],
];
const customerCategories = [
  ["all", "Tất cả"],
  ["interaction", "Tương tác"],
  ["suggestion", "Gợi ý"],
] as const;

function iconFor(notification: INotiResponse) {
  if (getNotificationCategory(notification) === "interaction") return { Icon: Heart, color: "bg-[#eff6ff]" };
  if (getNotificationCategory(notification) === "warning") {
    const title = notification.Title.toLowerCase();
    if (title.includes("người dùng")) return { Icon: UserRoundX, color: "bg-[#fdf2f2]" };
    if (title.includes("tin đăng")) return { Icon: FileWarning, color: "bg-[#fdf2f2]" };
    if (title.includes("spam") || title.includes("nghi ngờ")) return { Icon: FileX2, color: "bg-[#fdf2f2]" };
    if (title.includes("dịch vụ")) return { Icon: Unlink, color: "bg-[#fdf2f2]" };
    if (title.includes("truy cập")) return { Icon: FolderInput, color: "bg-[#fdf2f2]" };
    if (title.includes("hệ thống")) return { Icon: ShieldAlert, color: "bg-[#fdf2f2]" };
    return { Icon: Hand, color: "bg-[#fdf2f2]" };
  }
  if (notification.ReferenceTypeName === "LeaveRequest") {
    const text = `${notification.Title} ${notification.Description}`.toLowerCase();
    if (text.includes("hủy")) return { Icon: CircleX, color: "bg-[#f5f5f5]" };
    if (text.includes("từ chối")) return { Icon: CircleMinus, color: "bg-[#fef2f2]" };
    if (text.includes("được duyệt")) return { Icon: CircleCheckBig, color: "bg-[#e7f3c9]" };
    return { Icon: FilePenLine, color: "bg-[#f5f5f5]" };
  }
  const title = notification.Title.toLowerCase();
  if (isBirthdayNotification(notification) || title.includes("sự kiện nội bộ")) return { Icon: FilePenLine, color: "bg-[#f5f5f5]" };
  if (title.normalize("NFC").includes("nghỉ lễ")) return { Icon: PartyPopper, color: "bg-[#f5f5f5]" };
  if (title.includes("báo cáo")) return { Icon: ChartNoAxesCombined, color: "bg-[#f5f5f5]" };
  if (title.includes("họp")) return { Icon: Megaphone, color: "bg-[#f5f5f5]" };
  if (title.includes("hội thảo")) return { Icon: Handshake, color: "bg-[#f5f5f5]" };
  if (title.includes("đào tạo")) return { Icon: GraduationCap, color: "bg-[#f5f5f5]" };
  return { Icon: PartyPopper, color: "bg-[#f5f5f5]" };
}

function matches(notification: INotiResponse, audience: "customer" | "internal", category: Category) {
  const own = getNotificationCategory(notification);
  if ((own === "interaction") !== (audience === "customer")) return false;
  return category === "all" || own === category;
}

function displayTitle(notification: INotiResponse) {
  if (notification.ReferenceTypeName !== "LeaveRequest") return notification.Title;
  const text = `${notification.Title} ${notification.Description}`.toLowerCase();
  if (text.includes("hủy")) return "Yêu cầu đã được hủy";
  if (text.includes("từ chối")) return "Yêu cầu bị từ chối";
  if (text.includes("được duyệt")) return "Yêu cầu được phê duyệt";
  return "Yêu cầu nghỉ phép mới";
}

export default function TopNotification() {
  const [open, setOpen] = useState(false);
  const [opts, setOpts] = useState<INotiOpts>({ pageIndex: 1, pageSize: 20 });
  const [items, setItems] = useState<INotiUserResponse[]>([]);
  const [audience, setAudience] = useState<"customer" | "internal">("internal");
  const [category, setCategory] = useState<Category>("all");
  const [selected, setSelected] = useState<{ notification: INotiResponse; leave?: ILeaveResponse; employee?: IUserAdminResponse; employeeState?: "loading" | "error" }>();
  const router = useRouter();
  const [selectedReport, setSelectedReport] = useState<IReportSpamResponse>();
  const [selectedFeed, setSelectedFeed] = useState<{ feed: IFeedResponse; notification: INotiResponse }>();
  const employees = useRef(new Map<number, IUserAdminResponse>());
  const [hasMore, setHasMore] = useState(true);
  const { data: count } = userAdminApi.useCountUnReadNoti();
  const { data, error, isLoading, mutate: refreshItems } = userAdminApi.useGetNotifications(opts);

  useEffect(() => {
    if (!data?.data) return;
    setHasMore(data.data.length === opts.pageSize);
    setItems((previous) => opts.pageIndex === 1 ? data.data : [...previous, ...data.data.filter((next) => !previous.some((item) => item.Notification.Id === next.Notification.Id))]);
  }, [data, opts.pageIndex, opts.pageSize]);

  const visible = useMemo(() => items.filter((item) => matches(item.Notification, audience, category)), [items, audience, category]);
  // API chỉ trả tổng chưa đọc: phần của Khách hàng đếm trên các thông báo đã tải (chưa đọc luôn xếp trước).
  const customerUnread = items.filter((item) => item.Status === 0 && matches(item.Notification, "customer", "all")).length;
  const unreadOf = { customer: customerUnread, internal: Math.max((count?.data ?? 0) - customerUnread, 0) };

  useEffect(() => {
    if (open && (audience === "customer" || category !== "all") && category !== "suggestion" && visible.length === 0 && hasMore && !isLoading && !error && opts.pageIndex < 5) {
      setOpts((previous) => ({ ...previous, pageIndex: previous.pageIndex + 1 }));
    }
  }, [open, audience, category, visible.length, hasMore, isLoading, error, opts.pageIndex]);

  const openItem = async (item: INotiUserResponse) => {
    const notification = item.Notification;
    try {
      let leave: ILeaveResponse | undefined;
      let employee: IUserAdminResponse | undefined;
      let feed: IFeedResponse | undefined;
      let report: IReportSpamResponse | undefined;
      if (notification.ReferenceTypeName === "LeaveRequest") {
        const id = Number(notification.ReferenceId);
        if (Number.isInteger(id) && id > 0) {
          const response = await axiosClient.get<any, IApiResponse<ILeaveResponse>>(`${leaveRequestRoutes.base}/${id}`);
          leave = response.data;
        }
      } else if (notification.ReferenceTypeName === "Feed") {
        const referenceId = Number(notification.ReferenceId);
        if (!Number.isInteger(referenceId) || referenceId <= 0) {
          throw new Error("Thông báo không có mã tin đăng hợp lệ.");
        }
        const response = await feedApi.getById(referenceId);
        if (!response.data?.Id) {
          throw new Error("Không tìm thấy tin đăng cần kiểm duyệt.");
        }
        feed = response.data;
      } else if (notification.ReferenceTypeName === "ReportSpam" && Number(notification.ReferenceId) > 0) {
        // Thông báo cũ lưu mã phiếu bằng 0: vẫn mở popup thông báo chung bên dưới.
        report = (await reportSpamApi.getById(Number(notification.ReferenceId))).data;
      }
      await notiApi.getById(notification.Id);
      setItems((previous) => previous.map((entry) => entry.Notification.Id === notification.Id ? { ...entry, Status: 1 } : entry));
      void mutate(userAdminApi.countUnReadKey);
      const propertyId = Number(notification.ReferenceId);
      if (notification.ReferenceTypeName === "Property" && propertyId > 0) {
        setOpen(false);
        router.push(`${AppRoutes.property.url}/${propertyId}`);
        return;
      }
      if (report) {
        setSelectedReport(report);
        setOpen(false);
        return;
      }
      if (feed) {
        setSelectedFeed({ feed, notification });
        setOpen(false);
        return;
      }
      const employeeId = leave?.UserRequestId;
      employee = employeeId ? employees.current.get(employeeId) : undefined;
      setSelected({ notification, leave, employee, employeeState: employeeId && !employee ? "loading" : undefined });
      setOpen(false);
      if (employeeId && !employee) {
        void userAdminApi.getById(employeeId).then((user) => {
          employees.current.set(employeeId, user.data);
          setSelected((current) => current?.notification.Id === notification.Id ? { ...current, employee: user.data, employeeState: undefined } : current);
        }).catch(() => {
          setSelected((current) => current?.notification.Id === notification.Id ? { ...current, employeeState: "error" } : current);
        });
      }
    } catch {
      toast.error("Không thể mở thông báo hoặc tin đăng. Vui lòng thử lại.");
    }
  };

  const markAllRead = async () => {
    try {
      await notiApi.markAllAsRead();
      setItems((previous) => previous.map((entry) => ({ ...entry, Status: 1 })));
      void mutate(userAdminApi.countUnReadKey);
      void refreshItems();
    } catch {
      toast.error("Không thể đánh dấu đã đọc. Vui lòng thử lại.");
    }
  };

  return <>
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild><Button variant="outline" size="icon" className="relative rounded-full border-[#e5e5e5]" aria-label={(count?.data ?? 0) > 0 ? `Thông báo, ${count?.data} chưa đọc` : "Thông báo"}><Bell className="size-5" />{(count?.data ?? 0) > 0 && <span aria-hidden className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#dc3e42] px-1 text-[11px] font-semibold leading-none text-white ring-2 ring-white">{(count?.data ?? 0) > 99 ? "99+" : count?.data}</span>}</Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-[min(384px,calc(var(--app-vw100)-24px))] overflow-hidden rounded-2xl border-0 bg-white p-0 shadow-[0_16px_32px_-12px_rgba(59,59,59,0.25)]">
        <div className="flex h-[60px] items-center justify-between gap-3 px-6">
          <strong className="text-lg leading-7">THÔNG BÁO</strong>
          <div className="flex items-center gap-8"><button type="button" onClick={markAllRead} className="flex shrink-0 items-center gap-2 text-sm font-medium text-[#0688f0]"><CheckCheck className="size-6 text-black" />Đọc tất cả</button><button type="button" onClick={() => setOpen(false)} aria-label="Đóng thông báo"><X className="size-6" /></button></div>
        </div>
        <div role="tablist" className="flex h-[46px] items-end border-b border-[#e5e5e5] px-6 text-sm font-medium">
          {(["customer", "internal"] as const).map((value) => <button type="button" role="tab" key={value} aria-selected={audience === value} onClick={() => { setAudience(value); setCategory("all"); }} className={`flex h-[46px] items-center gap-1 border-b-2 px-4 ${audience === value ? "border-[#0688f0] font-semibold" : "border-transparent"}`}>{value === "customer" ? "Khách hàng" : "Nội bộ"}{unreadOf[value] > 0 && <span className="flex size-[26px] items-center justify-center rounded-full bg-[#dc3e42] text-xs font-normal text-white">{unreadOf[value] > 99 ? "99+" : unreadOf[value]}</span>}</button>)}
        </div>
        <div className="flex min-h-[64px] flex-wrap items-center gap-2 px-6 py-3">
          {(audience === "customer" ? customerCategories : internalCategories).map(([value, label]) => {
            const categoryCount = Math.min(items.filter((item) => matches(item.Notification, audience, value)).length, 99);
            return <button type="button" key={value} onClick={() => setCategory(value)} className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium leading-5 ${category === value ? "bg-[#0a0a0a] text-white" : "bg-[#f5f5f5] text-[#0a0a0a]"}`}>{label}<span className="ml-1">({categoryCount}{hasMore && value !== "suggestion" ? "+" : ""})</span></button>;
          })}
        </div>
        <div className="max-h-[min(896px,calc(var(--app-vh100)-226px))] min-h-[200px] overflow-y-auto" onScroll={(event) => { const target = event.currentTarget; if (category !== "suggestion" && hasMore && !isLoading && target.scrollHeight - target.scrollTop <= target.clientHeight + 16) setOpts((previous) => ({ ...previous, pageIndex: previous.pageIndex + 1 })); }}>
          {visible.map((item) => {
            const { Icon, color } = iconFor(item.Notification);
            const unread = item.Status === 0;
            return (
              <button
                type="button"
                key={item.Notification.Id}
                onClick={() => void openItem(item)}
                className={`flex h-auto min-h-[128px] w-full gap-3 border-b border-b-[#e5e5e5] px-6 py-4 text-left ${unread ? "bg-[#eff6ff] hover:bg-[#e6f1ff]" : "bg-white hover:bg-[#fafafa]"}`}
              >
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${color}`}><Icon className="size-6" /></span>
                <span className="min-w-0 flex-1">
                  <strong className={`block text-base leading-6 text-[#0a0a0a] ${unread ? "font-bold" : "font-semibold"}`}>{displayTitle(item.Notification)}</strong>
                  <span className="mt-1 block max-h-10 overflow-hidden text-sm leading-5">{notificationPlainText(item.Notification.Description)}</span>
                  <span className="mt-3 flex items-center justify-between gap-2 text-xs leading-4 text-[#a1a1aa]">
                    <span>{formatTimeAgo(dayjs(item.Notification.CreatedDate))}</span>
                    {unread && <span className="shrink-0 rounded-full bg-[#dbeafe] px-2 py-0.5 font-bold text-[#0d74ce]">CHƯA ĐỌC</span>}
                  </span>
                </span>
              </button>
            );
          })}
          {/* shortcut: chưa có nguồn dữ liệu Gợi ý, nối vào khi có quy tắc ghép khách với BĐS. */}
          {category === "suggestion" && <p className="p-6 text-center text-sm text-[#737373]">Chưa có gợi ý nào</p>}
          {category !== "suggestion" && error && <button type="button" onClick={() => void refreshItems()} className="w-full p-6 text-center text-sm font-medium text-[#0688f0]">Không tải được thông báo. Thử lại</button>}
          {category !== "suggestion" && !error && isLoading && visible.length === 0 && <p className="p-6 text-center text-sm text-[#737373]">Đang tải thông báo...</p>}
          {category !== "suggestion" && !error && !isLoading && visible.length === 0 && hasMore && <button type="button" onClick={() => setOpts((previous) => ({ ...previous, pageIndex: previous.pageIndex + 1 }))} className="w-full p-6 text-center text-sm font-medium text-[#0688f0]">Tải thêm thông báo</button>}
          {category !== "suggestion" && !error && !isLoading && visible.length === 0 && !hasMore && <p className="p-6 text-center text-sm text-[#737373]">Không có thông báo</p>}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
    {selected && <NotificationDetailDialog {...selected} onClose={() => setSelected(undefined)} />}
    {selectedReport && <ReportNotificationDialog report={selectedReport} onClose={() => setSelectedReport(undefined)} />}
    {selectedFeed && <FeedModalPreview isModalOpen data={selectedFeed.feed} moderationNotification={selectedFeed.notification} handleCancel={() => { setSelectedFeed(undefined); void mutate(feedApi.mutateKey); }} onSubmit={() => undefined} />}
  </>;
}
