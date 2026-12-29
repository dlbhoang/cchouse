"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import dayjs from "dayjs";
import { BriefcaseBusiness, CalendarDays, ChevronDown, CircleUserRound, FileText, Loader2, UserRound, UserRoundCheck } from "lucide-react";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { mutate } from "swr";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { leaveRequestRoutes } from "@/constants/routes/leave-request-routes";
import { DatePicker } from "@/lib/components/antd-lucide";
import { useAdminContext } from "@/lib/stored";
import { calculateDuration } from "@/lib/utils";
import { axiosClient } from "@/services/api/api_config";
import { type ILeaveRequest, LeaveRequestSchema, toLeavePayload } from "../types/leave-request";

type Props = { isOpen: boolean; onClose: () => void };

export default function LeaveRequestCreate({ isOpen, onClose }: Props) {
  const { data: session } = useSession();
  const { managers } = useAdminContext();
  const manager = managers.find((item) => item.Id === session?.user?.ManagedBy);
  const [submitError, setSubmitError] = useState("");
  const form = useForm<ILeaveRequest>({
    resolver: zodResolver(LeaveRequestSchema),
    defaultValues: { StartDate: undefined, EndDate: undefined, RequestNotes: "", Type: 6 },
  });
  const startDate = form.watch("StartDate");
  const endDate = form.watch("EndDate");
  const notes = form.watch("RequestNotes") ?? "";
  const days = startDate && endDate ? calculateDuration(startDate, endDate) : 0;

  const close = () => {
    if (form.formState.isSubmitting) return;
    form.reset();
    setSubmitError("");
    onClose();
  };

  const submit = async (data: ILeaveRequest) => {
    setSubmitError("");
    try {
      await axiosClient.post(leaveRequestRoutes.base, toLeavePayload(data));
      mutate((key) =>
        typeof key === "string"
          ? key.startsWith(leaveRequestRoutes.base) || key.startsWith(leaveRequestRoutes.count)
          : Array.isArray(key) && [leaveRequestRoutes.base, leaveRequestRoutes.count].includes(key[0])
      );
      form.reset();
      onClose();
    } catch (error) {
      const response = error as { data?: { message?: string }; message?: string };
      setSubmitError(response.data?.message || response.message || "Không thể gửi yêu cầu. Vui lòng thử lại.");
    }
  };

  const row = (Icon: typeof UserRound, label: string, value: React.ReactNode) => (
    <div className="flex min-h-6 items-center justify-between gap-4">
      <span className="flex shrink-0 items-center gap-3 text-base text-[#737373]"><Icon className="size-6 text-[#0a0a0a]" strokeWidth={1.8} />{label}</span>
      <span className="min-w-0 text-right text-base font-semibold text-[#0a0a0a]">{value}</span>
    </div>
  );

  return <Dialog open={isOpen} onOpenChange={(open) => { if (!open) close(); }}>
    <DialogContent overlayClassName="bg-black/30" className="flex max-h-[calc(var(--app-vh100)-32px)] w-[min(768px,calc(var(--app-vw100)-32px))] max-w-none flex-col gap-0 overflow-hidden rounded-lg border-0 bg-white p-0 shadow-none [&>button]:right-6 [&>button]:top-4 [&>button>svg]:size-6">
      <header className="flex h-[60px] shrink-0 items-center border-b border-[#e5e5e5] px-6">
        <DialogTitle className="text-lg font-bold leading-7 text-[#0a0a0a]">TẠO ĐƠN XIN NGHỈ PHÉP</DialogTitle>
      </header>
      <Form {...form}>
        <form id="leave-request-create-form" onSubmit={form.handleSubmit(submit)} className="min-h-0 flex-1 overflow-y-auto p-6">
          <div className="rounded-xl border border-[#e5e5e5] p-6 max-sm:p-4">
            <h3 className="mb-6 text-base font-semibold leading-6">Thông tin cơ bản</h3>
            <div className="space-y-4">
              {row(UserRoundCheck, "Trạng thái", <span className="inline-flex items-center gap-1 rounded-[10px] bg-[#dbeafe] px-2.5 py-0.5 text-xs font-medium text-[#2463eb]"><span className="size-2 rounded-full bg-[#3b82f6]" />Chờ duyệt</span>)}
              {row(CircleUserRound, "Họ và tên", <span className="inline-flex items-center gap-3"><Avatar className="size-8"><AvatarImage src={String(session?.user?.Avatar ?? "")} className="object-cover" /><AvatarFallback>{session?.user?.Name?.charAt(0) || "?"}</AvatarFallback></Avatar>{session?.user?.Name || "Đang tải..."}</span>)}
              {row(BriefcaseBusiness, "Chức vụ", session?.user?.RoleName || "Đang tải...")}
              <div className="flex min-h-10 items-center justify-between gap-4 max-sm:flex-wrap">
                <label htmlFor="leave-request-dates" className="flex shrink-0 items-center gap-3 text-base text-[#737373]"><CalendarDays className="size-6 text-[#0a0a0a]" strokeWidth={1.8} />Thời gian nghỉ</label>
                <DatePicker.RangePicker
                  id="leave-request-dates"
                  value={[startDate ? dayjs(startDate) : null, endDate ? dayjs(endDate) : null]}
                  onChange={(dates) => {
                    form.setValue("StartDate", dates?.[0]?.toDate() as Date, { shouldValidate: true });
                    form.setValue("EndDate", dates?.[1]?.toDate() as Date, { shouldValidate: true });
                  }}
                  format="DD/MM/YYYY"
                  placeholder={["Từ ngày", "Đến ngày"]}
                  inputReadOnly
                  getPopupContainer={(trigger) => trigger.parentElement || document.body}
                  className="h-10 w-[220px] rounded-[10px]"
                />
              </div>
              {(form.formState.errors.StartDate || form.formState.errors.EndDate) && <p className="text-right text-sm text-[#dc3e42]">{form.formState.errors.StartDate ? "Vui lòng chọn ngày bắt đầu" : form.formState.errors.EndDate?.message === "Invalid date" ? "Vui lòng chọn ngày kết thúc" : form.formState.errors.EndDate?.message}</p>}
              <div className="flex items-center justify-between border-t border-[#e5e5e5] pt-4 pl-9 text-base font-medium">
                <span>Số ngày nghỉ:</span><strong className="font-semibold text-[#2463eb]">{days > 0 ? days : "--"} ngày</strong>
              </div>
            </div>
            <div className="mt-8">
              <label htmlFor="leave-request-notes" className="mb-4 flex items-center gap-3 text-base text-[#737373]"><FileText className="size-6 text-[#0a0a0a]" strokeWidth={1.8} />Lý do nghỉ phép</label>
              <div className="relative">
                <textarea id="leave-request-notes" {...form.register("RequestNotes")} maxLength={300} placeholder="Miêu tả rõ lý do xin nghỉ phép" className="h-[168px] w-full resize-none rounded-[10px] border border-[#e5e5e5] p-3 pr-10 text-sm leading-5 outline-none placeholder:text-[#a1a1aa] focus:border-[#0688f0]" />
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-[#0a0a0a]" strokeWidth={2} />
              </div>
              <div className="mt-1 flex justify-between gap-2 text-xs leading-4"><span className="text-[#dc3e42]">{form.formState.errors.RequestNotes?.message}</span><span className="text-[#a1a1aa]">{notes.length}/300 kí tự</span></div>
            </div>
            <div className="mt-6 rounded-lg bg-[#dbeafe] px-4 py-2 text-base font-medium leading-6">
              <ul className="list-disc pl-6"><li>Cam kết bàn giao lại công việc cho phòng Kinh doanh, không gây chậm trễ tiến độ công việc.</li><li>Cam kết thực hiện đúng quy định công ty.</li></ul>
            </div>
            <div className="mt-4 rounded-lg bg-[#f5f5f5] px-4 py-2 text-base leading-6">
              <div className="space-y-4">{row(UserRound, "Quản lý / Người kiểm duyệt", manager?.Name || "Chưa có thông tin")}{row(BriefcaseBusiness, "Chức vụ", manager?.RoleName || "Chưa có thông tin")}</div>
              <ul className="mt-4 list-disc pl-6 font-medium"><li>Thời gian quản lý kiểm duyệt yêu cầu xin nghỉ phép tối đa 03 (ba) tiếng trong giờ làm việc; ngoài giờ làm việc nhân sự vui lòng liên hệ trực tiếp quản lý.</li><li>Trường hợp từ chối yêu cầu xin nghỉ phép: quản lý nêu lý do cụ thể.</li></ul>
            </div>
            {submitError && <p role="alert" className="mt-4 text-sm text-[#dc3e42]">{submitError}</p>}
          </div>
        </form>
      </Form>
      <footer className="flex shrink-0 justify-end gap-2 border-t border-[#e5e5e5] px-6 py-4">
        <Button type="button" variant="outline" onClick={close} disabled={form.formState.isSubmitting} className="h-10 rounded-[10px] px-4 text-base font-medium">Hủy</Button>
        <Button type="submit" variant="ghost" form="leave-request-create-form" disabled={form.formState.isSubmitting} className="h-10 rounded-[10px] bg-[#0688f0] px-4 text-base font-medium text-white hover:bg-[#087bda] hover:text-white">{form.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}Gửi yêu cầu</Button>
      </footer>
    </DialogContent>
  </Dialog>;
}
