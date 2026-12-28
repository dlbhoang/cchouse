"use client";

import { RecipientPicker } from "./RecipientPicker";
import { DatePicker } from "@/lib/components/antd-lucide";
import { FilterField } from "@/lib/components/shared/MyFormItem/FilterField";
import {
  Alert,
  Button,
  Input,
  Radio,
  Select,
  Spin,
  Tooltip,
} from "antd";
import {
  ArrowLeft,
  Image as ImageIcon,
  Minus,
  Paperclip,
  X,
} from "lucide-react";
import type { RcFile } from "antd/es/upload";
import dayjs, { type Dayjs } from "dayjs";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import TinyEditor from "@/lib/components/shared/tiny-editor";
import "@/lib/pages/config/notifications/notification-management.css";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import { ETableName } from "@/lib/core/enum";
import type { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import type { IUserAdminResponse } from "@/services/api/userAdmin/IUserAdmin";
import userAdminApi from "@/services/api/userAdmin/userAdminApi";
import { ENotiStatus, type INotiRequest, isScheduledNoti } from "@/services/api/notifications/INoti";
import notiApi from "@/services/api/notifications/notiApi";
import { fileServices } from "@/services/api/services/fileServices";

// Khớp RequestSizeLimit của Utils/Upload (10 MiB + 64 KB cho phần multipart).
const ATTACHMENT_MAX_MB = 10;

const departmentOptions = [
  "Kinh doanh",
  "Pháp lý",
  "Lập trình viên",
  "Viết content",
  "Marketing",
  "Đào tạo",
  "Thủ quỹ",
];
const recipientGroupOptions = ["Tất cả", ...departmentOptions];

function plainText(html: string) {
  if (typeof DOMParser === "undefined") {
    return html.replace(/<[^>]*>/g, " ").trim();
  }
  return new DOMParser().parseFromString(html, "text/html").body.textContent?.trim() ?? "";
}

function attachmentPaths(value: unknown): string[] {
  if (typeof value === "string") return value.split("|").filter(Boolean);
  if (!Array.isArray(value)) return [];
  return value.filter((path): path is string => typeof path === "string");
}

export default function NotificationEditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const notificationId = Number(searchParams.get("id")) || 0;
  const imageInput = useRef<HTMLInputElement>(null);
  const attachmentInput = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File>();
  const [imagePreview, setImagePreview] = useState("");
  const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);
  const [existingAttachmentPaths, setExistingAttachmentPaths] = useState<string[]>([]);
  const [audience, setAudience] = useState<"group" | "specific">("group");
  const [selectedGroups, setSelectedGroups] = useState<string[]>(["Tất cả"]);
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [staff, setStaff] = useState<IUserAdminResponse[]>([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [staffError, setStaffError] = useState("");
  const [notificationLoading, setNotificationLoading] = useState(
    notificationId > 0
  );
  const [notificationError, setNotificationError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [scheduleDate, setScheduleDate] = useState<Dayjs | null>(null);
  const [canSchedule, setCanSchedule] = useState<boolean>();

  useEffect(() => {
    let active = true;
    const loadStaff = async () => {
      try {
        const firstPage = await userAdminApi.get({
          Status: 1,
          pageIndex: 1,
          pageSize: 500,
        });
        const totalPages = Math.ceil(
          (firstPage.totalRow ?? firstPage.data.length) / 500
        );
        const rest = await Promise.all(
          Array.from({ length: Math.max(totalPages - 1, 0) }, (_, index) =>
            userAdminApi.get({
              Status: 1,
              pageIndex: index + 2,
              pageSize: 500,
            })
          )
        );
        if (active) {
          setStaff([
            ...(firstPage.data ?? []),
            ...rest.flatMap((page) => page.data ?? []),
          ]);
        }
      } catch {
        if (active) {
          setStaffError("Không tải được danh sách nhân sự để chọn người nhận.");
        }
      } finally {
        if (active) setStaffLoading(false);
      }
    };
    void loadStaff();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    notiApi
      .supportsSchedule()
      .catch(() => false)
      .then((supported) => {
        if (active) setCanSchedule(supported);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!notificationId) return;
    let active = true;
    const loadNotification = async () => {
      try {
        const response = await notiApi.getById(notificationId);
        if (!active || !response.data) return;
        const item = response.data;
        setIsSent(item.Status !== ENotiStatus.Draft && !isScheduledNoti(item));
        setScheduleDate(item.ScheduleDate ? dayjs(item.ScheduleDate) : null);
        setTitle(item.Title ?? "");
        setContent(item.Description ?? "");
        setImagePreview(item.Thumbnail ?? "");
        setExistingAttachmentPaths(attachmentPaths(item.AttachFiles));
        const recipients = item.SendToUsers ?? [];
        setSelectedUsers(recipients);
        if (recipients.length > 0) setAudience("specific");
      } catch {
        if (active) {
          setNotificationError("Không tải được thông báo cần chỉnh sửa.");
        }
      } finally {
        if (active) setNotificationLoading(false);
      }
    };
    void loadNotification();
    return () => {
      active = false;
    };
  }, [notificationId]);

  useEffect(() => {
    if (!imageFile) return;
    const objectUrl = URL.createObjectURL(imageFile);
    setImagePreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const recipientCount = useMemo(() => {
    if (audience === "specific") return selectedUsers.length;
    if (selectedGroups.includes("Tất cả")) return staff.length;
    return staff.filter((person) =>
      selectedGroups.includes(person.Department ?? "")
    ).length;
  }, [audience, selectedGroups, selectedUsers, staff]);

  const recipientIds = useMemo(() => {
    if (audience === "specific") {
      return [...new Set(selectedUsers.filter((id) => Number.isInteger(id) && id > 0))];
    }
    return [
      ...new Set(
        staff
          .filter(
            (person) =>
              selectedGroups.includes("Tất cả") ||
              selectedGroups.includes(person.Department ?? "")
          )
          .map((person) => person.Id)
          .filter((id): id is number => typeof id === "number" && id > 0)
      ),
    ];
  }, [audience, selectedGroups, selectedUsers, staff]);

  const changeGroups = (groups: string[]) => {
    if (groups.includes("Tất cả") && groups.length > 1) {
      setSelectedGroups(groups.filter((group) => group !== "Tất cả"));
      return;
    }
    setSelectedGroups(groups);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const allowedTypes = new Set([
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/png",
      "image/jpeg",
    ]);
    const selectedFiles = Array.from(files);
    const validFiles = selectedFiles.filter((file) => {
      if (!allowedTypes.has(file.type)) {
        toast.error(`Không hỗ trợ định dạng "${file.type || file.name}".`);
        return false;
      }
      if (file.size > ATTACHMENT_MAX_MB * 1024 * 1024) {
        toast.error(`Tệp "${file.name}" vượt quá dung lượng ${ATTACHMENT_MAX_MB}MB.`);
        return false;
      }
      return true;
    });
    setAttachmentFiles((current) => [
      ...current,
      ...validFiles.filter(
        (file) =>
          !current.some(
            (item) => item.name === file.name && item.size === file.size
          )
      ),
    ]);
  };

  const saveNotification = async (status: ENotiStatus.Draft | ENotiStatus.PendingReview) => {
    if (!title.trim()) {
      toast.error("Vui lòng nhập tiêu đề thông báo.");
      return;
    }
    if (!plainText(content)) {
      toast.error("Vui lòng nhập nội dung thông báo.");
      return;
    }
    if (!imageFile && !imagePreview) {
      toast.error("Vui lòng thêm hình minh họa thông báo.");
      return;
    }
    if (recipientIds.length === 0) {
      toast.error("Vui lòng chọn ít nhất một người nhận.");
      return;
    }
    if (
      status !== ENotiStatus.Draft &&
      !isSent &&
      scheduleDate &&
      !scheduleDate.isAfter(dayjs())
    ) {
      toast.error("Giờ hẹn gửi đã qua. Chọn giờ khác hoặc xoá để gửi ngay.");
      return;
    }

    try {
      setIsSubmitting(true);
      let thumbnail = imagePreview;
      if (imageFile) {
        const uploadedImages = await fileServices.uploadOriginImages(
          [imageFile],
          ETableName.Notification
        );
        if (!uploadedImages[0]) {
          throw new Error("Không tải lên được hình minh họa.");
        }
        thumbnail = uploadedImages[0];
      }

      const newAttachments: IMyUploadFile[] = attachmentFiles.map(
        (file, index) => {
          const originFileObj = Object.assign(
            new File([file], file.name, {
              type: file.type,
              lastModified: file.lastModified,
            }),
            // không gán lastModifiedDate: trên Chrome đó là thuộc tính chỉ đọc của File, gán vào sẽ báo lỗi
            { uid: `notification-${Date.now()}-${index}` }
          ) as RcFile;
          return {
            uid: originFileObj.uid,
            name: file.name,
            size: file.size,
            type: file.type,
            originFileObj,
          };
        }
      );
      // Giới hạn của API tính trên cả lần gửi, nên gửi từng tệp một.
      const uploadedAttachments: string[] = [];
      for (const attachment of newAttachments) {
        const paths = await fileServices.uploadFiles([attachment], "Notification");
        if (!paths.length) {
          throw new Error(`Không tải lên được tệp "${attachment.name}".`);
        }
        uploadedAttachments.push(...paths);
      }
      const request: INotiRequest = {
        Id: notificationId,
        Title: title.trim(),
        Summary: plainText(content).slice(0, 160),
        Description: content,
        Thumbnail: thumbnail,
        AttachFiles: [...existingAttachmentPaths, ...uploadedAttachments],
        SendToUsers: recipientIds,
        ScheduleDate: scheduleDate?.format("YYYY-MM-DDTHH:mm:00") ?? null,
      };

      if (status === ENotiStatus.Draft) {
        await notiApi.saveDraft(request);
        toast.success("Đã lưu thông báo vào bản nháp.");
      } else {
        await notiApi.submitForApproval(request);
        toast.success(
          scheduleDate && !isSent
            ? `Đã hẹn gửi lúc ${scheduleDate.format("HH:mm DD/MM/YYYY")}.`
            : "Đã gửi thông báo để duyệt."
        );
      }
      router.push(AppRoutes.notifications.url);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Không thể lưu thông báo. Vui lòng thử lại."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (notificationLoading || staffLoading) {
    return (
      <div className="flex min-h-[calc(50*var(--app-vh))] items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <main className="notification-form min-h-full bg-[#fbfbfd] p-4">
      <header className="mb-4">
        <button
          type="button"
          onClick={() => router.push(AppRoutes.notifications.url)}
          className="mb-1 flex items-center gap-2 text-lg font-bold text-[#0a0a0a]"
        >
          <ArrowLeft size={20} aria-hidden="true" />
          Quản lý thông báo
        </button>
        <p className="m-0 text-xs text-[#737373]">
          Quản lý thông báo <span className="mx-1">/</span>{" "}
          {notificationId ? "Chỉnh sửa thông báo" : "Thêm thông báo mới"}
        </p>
      </header>

      {staffError && (
        <Alert className="mb-4" type="error" showIcon message={staffError} />
      )}
      {notificationError && (
        <Alert
          className="mb-4"
          type="error"
          showIcon
          message={notificationError}
        />
      )}

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,771fr)_minmax(420px,541fr)]">
        <section className="rounded-xl bg-white p-6">
          <div className="mb-5 flex items-center justify-between border-b border-[#e5e5e5] pb-4">
            <h1 className="m-0 text-lg font-bold text-[#0a0a0a]">
              Nội dung thông báo
            </h1>
            <Minus size={20} aria-hidden="true" />
          </div>

          <label className="mb-2 block text-sm font-medium">
            Hình minh họa <span className="text-[#dc3e42]">*</span>
          </label>
          <div className="relative mb-2 flex aspect-video w-full max-w-[480px] items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#d4d4d8] bg-[#f5f5f5] text-[#a1a1aa] hover:border-[#0688f0]">
            {imagePreview ? (
              <>
                <button
                  type="button"
                  onClick={() => imageInput.current?.click()}
                  className="h-full w-full"
                  aria-label="Thay hình minh họa"
                >
                  <img
                    src={imagePreview}
                    alt="Ảnh minh họa thông báo"
                    className="h-full w-full object-contain"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImageFile(undefined);
                    setImagePreview("");
                  }}
                  aria-label="Gỡ hình minh họa"
                  className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-white text-[#0a0a0a] shadow"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => imageInput.current?.click()}
                className="flex h-full w-full flex-col items-center justify-center gap-2"
                aria-label="Thêm ảnh"
              >
                <ImageIcon size={28} aria-hidden="true" />
                <span className="text-sm">Thêm ảnh</span>
              </button>
            )}
          </div>
          <p className="mb-6 text-xs text-[#737373]">
            Kích thước khuyến nghị: 960 × 540 px (tỉ lệ 16:9). PNG hoặc JPG, tối đa 8MB.
            Ảnh khác tỉ lệ vẫn hiện đủ, có viền trống hai bên.
          </p>
          <input
            ref={imageInput}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            aria-label="Chọn hình minh họa"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file && file.size > 8 * 1024 * 1024) {
                toast.error("Hình minh họa không được vượt quá 8MB.");
              } else if (file) {
                setImageFile(file);
              }
              event.target.value = "";
            }}
          />

          <FilterField label={<>Tiêu đề <span className="text-[#dc3e42]">*</span></>}>
            <Input
              id="notification-title"
              aria-label="Tiêu đề"
              value={title}
              maxLength={350}
              placeholder="Nhập"
              onChange={(event) => setTitle(event.target.value)}
            />
          </FilterField>
          <div className="mb-3 mt-1 text-right text-xs text-[#a1a1aa]">
            {title.length}/350 ký tự
          </div>

          <label className="mb-2 block text-sm font-medium">
            Nội dung <span className="text-[#dc3e42]">*</span>
          </label>
          <div className="notification-editor">
            <TinyEditor
              height={260}
              statusbar={false}
              toolbar="bold italic underline strikethrough | alignleft aligncenter alignright | link | bullist numlist | image"
              value={content}
              onChange={setContent}
            />
          </div>
        </section>

        <div className="flex flex-col gap-4">
          <section className="rounded-xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#e5e5e5] pb-4">
              <h2 className="m-0 text-lg font-bold text-[#0a0a0a]">
                Tệp đính kèm/ Hình ảnh
              </h2>
              <Minus size={20} aria-hidden="true" />
            </div>
            <button
              type="button"
              onClick={() => attachmentInput.current?.click()}
              className="flex h-36 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#d4d4d8] text-center hover:border-[#0688f0]"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0a0a0a]">
                <Paperclip size={18} aria-hidden="true" />
              </span>
              <span className="text-sm font-medium">
                Kéo thả tệp vào đây hoặc nhấn để tải lên
              </span>
              <span className="text-xs text-[#a1a1aa]">
                PDF, DOCX, PNG, JPG • Tối đa {ATTACHMENT_MAX_MB}MB mỗi tệp
              </span>
            </button>
            <input
              ref={attachmentInput}
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
              className="hidden"
              aria-label="Chọn tệp đính kèm"
              onChange={(event) => {
                handleFiles(event.target.files);
                event.target.value = "";
              }}
            />
            {existingAttachmentPaths.map((path, index) => (
              <div
                key={`${path}-${index}`}
                className="mt-2 flex items-center gap-2 rounded-lg border border-[#d4d4d8] px-3 py-2 text-xs"
              >
                <span className="rounded bg-[#fff0f0] px-1.5 py-1 font-semibold text-[#dc3e42]">
                  {path.split(".").pop()?.toUpperCase() || "FILE"}
                </span>
                <span className="min-w-0 flex-1 truncate">
                  {path.split("/").pop() || `Tệp ${index + 1}`}
                </span>
                <button
                  type="button"
                  aria-label={`Gỡ ${path.split("/").pop() || `tệp ${index + 1}`}`}
                  onClick={() =>
                    setExistingAttachmentPaths((current) =>
                      current.filter((_, fileIndex) => fileIndex !== index)
                    )
                  }
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            ))}
            {attachmentFiles.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="mt-2 flex items-center gap-2 rounded-lg border border-[#d4d4d8] px-3 py-2 text-xs"
              >
                <span className="rounded bg-[#fff0f0] px-1.5 py-1 font-semibold text-[#dc3e42]">
                  {file.name.split(".").pop()?.toUpperCase() || "FILE"}
                </span>
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <button
                  type="button"
                  aria-label={`Gỡ ${file.name}`}
                  onClick={() =>
                    setAttachmentFiles((current) =>
                      current.filter((_, fileIndex) => fileIndex !== index)
                    )
                  }
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            ))}
          </section>

          <section className="rounded-xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#e5e5e5] pb-4">
              <h2 className="m-0 text-lg font-bold text-[#0a0a0a]">
                👥 Đối tượng nhận
              </h2>
              <Minus size={20} aria-hidden="true" />
            </div>
            <div className="mb-4">
              <p className="mb-2 text-xs text-[#737373]">
                Gửi đến <span className="text-[#dc3e42]">*</span>
              </p>
              <Radio.Group
                value={audience}
                onChange={(event) => setAudience(event.target.value)}
                className="flex flex-wrap gap-5"
              >
                <Radio value="group">Nhóm người nhận</Radio>
                <Radio value="specific">Người nhận cụ thể</Radio>
              </Radio.Group>
            </div>

            {audience === "group" ? (
              <label className="mb-4 block text-xs text-[#737373]">
                Nhóm người nhận <span className="text-[#dc3e42]">*</span>
                <Select
                  mode="multiple"
                  className="mt-2 w-full"
                  value={selectedGroups}
                  onChange={changeGroups}
                  placeholder="Chọn nhóm"
                  options={recipientGroupOptions.map((value) => ({
                    value,
                    label: value,
                  }))}
                />
              </label>
            ) : (
              <div className="mb-4 block text-xs text-[#737373]">
                Người nhận cụ thể <span className="text-[#dc3e42]">*</span>
                <RecipientPicker staff={staff} value={selectedUsers} onChange={setSelectedUsers} />
              </div>
            )}

            {staffError && (
              <p className="mb-3 text-xs text-[#dc3e42]" role="alert">
                {staffError}
              </p>
            )}
            <div className="mb-4 mt-6">
              <FilterField label="Hẹn giờ gửi">
                <DatePicker
                  className="!h-10 w-full"
                  aria-label="Hẹn giờ gửi"
                  value={scheduleDate}
                  onChange={(value) => setScheduleDate(value)}
                  format="DD/MM/YYYY HH:mm"
                  showTime={{ format: "HH:mm" }}
                  needConfirm={false}
                  placeholder="Để trống để gửi ngay"
                  disabled={isSent || !canSchedule}
                  disabledDate={(day) => day.isBefore(dayjs(), "day")}
                />
              </FilterField>
              {canSchedule === false && !isSent && (
                <p className="mb-0 mt-1 text-xs text-[#737373]">
                  Máy chủ hiện tại chưa hỗ trợ hẹn giờ.
                </p>
              )}
            </div>
            <div className="rounded-xl bg-[#eff6ff] p-4">
              <p className="mb-1 text-[10px] font-medium uppercase text-[#737373]">
                Ước tính phạm vi gửi
              </p>
              <p className="m-0 text-2xl font-bold text-[#0688f0]">
                {recipientCount.toLocaleString("vi-VN")}{" "}
                <span className="text-sm">người</span>
              </p>
            </div>
          </section>
        </div>
      </div>

      <footer className="mt-4 flex flex-wrap justify-end gap-2 rounded-xl bg-white p-4">
        <Button onClick={() => router.push(AppRoutes.notifications.url)}>
          Hủy bỏ
        </Button>
        <Tooltip title={isSent ? "Thông báo đã gửi, không thể chuyển về nháp." : "Lưu thông báo ở trạng thái nháp, chưa gửi cho ai."}>
          <Button
            type="default"
            className="notification-secondary-btn"
            loading={isSubmitting}
            disabled={isSubmitting || isSent}
            onClick={() => void saveNotification(ENotiStatus.Draft)}
          >
            Lưu nháp
          </Button>
        </Tooltip>
        <Tooltip title="Gửi thông báo để quản trị viên xét duyệt.">
          <Button
            type="primary"
            className="notification-primary-btn"
            loading={isSubmitting}
            disabled={isSubmitting}
            onClick={() => void saveNotification(ENotiStatus.PendingReview)}
          >
            Gửi duyệt
          </Button>
        </Tooltip>
      </footer>
    </main>
  );
}
