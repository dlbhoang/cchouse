"use client";

import { FilterField } from "@/lib/components/shared/MyFormItem/FilterField";
import dayjs from "dayjs";
import {
  Avatar,
  Button,
  Input,
  Modal,
  Select,
  Tooltip,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  Image as ImageIcon,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { type INotiOpts, type INotiResponse, isScheduledNoti } from "@/services/api/notifications/INoti";
import notiApi from "@/services/api/notifications/notiApi";
import TableBase from "@/lib/components/shared/TableBase";
import "./notification-management.css";

const statuses = [
  { value: 0, label: "Chờ duyệt" },
  { value: 1, label: "Đã duyệt" },
  { value: 2, label: "Nháp" },
  { value: 3, label: "Từ chối" },
];

const categories = [
  { value: "Kinh doanh", label: "Kinh doanh" },
  { value: "Pháp lý", label: "Pháp lý" },
];

function formatCode(notification: INotiResponse) {
  return (
    notification.Code ??
    `NB-KD-${String(notification.Id).padStart(2, "0")}`
  );
}

function dateCell(value?: string) {
  if (!value) return <span className="text-[#a1a1aa]">---</span>;
  const date = dayjs(value);
  if (!date.isValid()) return <span className="text-[#a1a1aa]">---</span>;
  return (
    <span className="flex flex-col leading-5">
      <span>{date.format("DD/MM/YYYY")}</span>
      <span className="text-xs text-[#a1a1aa]">{date.format("HH:mm:ss")}</span>
    </span>
  );
}

function statusStyle(statusName?: string) {
  switch (statusName) {
    case "Chờ duyệt":
    case "Hẹn gửi":
      return "bg-[#eaf2ff] text-[#0688f0]";
    case "Đã duyệt":
      return "bg-[#e8f9ef] text-[#16a34a]";
    case "Nháp":
      return "bg-[#f0f0f0] text-[#292c33]";
    case "Từ chối":
      return "bg-[#fff0f0] text-[#dc3e42]";
    default:
      return "bg-[#f5f5f5] text-[#737373]";
  }
}

export default function NotificationsPage() {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>();
  const [selectedStatus, setSelectedStatus] = useState<number>();
  const [searchOptions, setSearchOptions] = useState<INotiOpts>({
    OriginNoti: true,
    pageIndex: 1,
    pageSize: 10,
  });
  const initialized = useRef(false);
  const { data, error, isLoading, mutate } = notiApi.useGet(searchOptions);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      return;
    }
    void mutate();
  }, [searchOptions, mutate]);

  const remove = (record: INotiResponse) =>
    Modal.confirm({
      title: "Xóa thông báo?",
      content: `Thông báo "${record.Title}" sẽ biến mất với tất cả người nhận.`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await notiApi.delete(record.Id);
        } catch {
          return; // axiosClient đã báo lỗi
        }
        // Xóa dòng cuối của trang thì lùi một trang, tránh hiện trang trống.
        if (data?.data.length === 1 && (searchOptions.pageIndex ?? 1) > 1)
          setSearchOptions((previous) => ({ ...previous, pageIndex: (previous.pageIndex ?? 1) - 1 }));
        else await mutate();
      },
    });

  const columns: ColumnsType<INotiResponse> = [
    {
      title: "Mã",
      dataIndex: "Code",
      width: 100,
      render: (_value, record) => (
        <span className="font-semibold">{formatCode(record)}</span>
      ),
    },
    {
      title: "Hình ảnh",
      dataIndex: "Thumbnail",
      width: 92,
      render: (thumbnail?: string) =>
        thumbnail ? (
          <img
            src={thumbnail}
            alt=""
            className="h-10 w-[60px] rounded object-contain"
          />
        ) : (
          <span className="flex h-10 w-[60px] items-center justify-center rounded bg-[#f5f5f5] text-[#a1a1aa]">
            <ImageIcon size={20} aria-hidden="true" />
          </span>
        ),
    },
    {
      title: "Tiêu đề",
      dataIndex: "Title",
      width: 150,
      render: (title: string) => (
        <span className="line-clamp-2 font-medium leading-5">{title}</span>
      ),
    },
    {
      title: "Người viết",
      dataIndex: "CreatedByName",
      width: 190,
      render: (_value, record) => (
        <div className="flex min-w-0 items-center gap-2">
          <Avatar
            size={24}
            src={record.CreatedAvatar || undefined}
            icon={<UserRound size={14} />}
          />
          <span className="min-w-0">
            <span className="block truncate font-medium">
              {record.CreatedByName || record.CreatedBy || "—"}
            </span>
            {record.CreatedByRole && (
              <span className="block truncate text-xs text-[#737373]">
                {record.CreatedByRole}
              </span>
            )}
          </span>
        </div>
      ),
    },
    {
      title: "Lượt xem",
      dataIndex: "ViewCount",
      width: 82,
      align: "center",
      render: (count?: number) =>
        typeof count === "number" ? count.toLocaleString("vi-VN") : "—",
    },
    {
      title: "Ngày đăng",
      dataIndex: "CreatedDate",
      width: 116,
      render: (value: string) => dateCell(value),
    },
    {
      title: "Người duyệt",
      dataIndex: "ApproverName",
      width: 120,
      render: (value?: string) => value || <span className="text-[#a1a1aa]">---</span>,
    },
    {
      title: "Ngày duyệt",
      dataIndex: "ApprovedDate",
      width: 116,
      render: (value?: string) => dateCell(value),
    },
    {
      title: "Trạng thái",
      dataIndex: "StatusName",
      width: 112,
      render: (statusName: string | undefined, record) => {
        const scheduled = isScheduledNoti(record);
        const value = scheduled ? "Hẹn gửi" : statusName;
        return (
          <>
            <span
              className={`inline-flex whitespace-nowrap items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(value)}`}
            >
              <span className="size-1.5 rounded-full bg-current" />
              {value || "Chưa có trạng thái"}
            </span>
            {scheduled && (
              <span className="mt-1 block text-xs text-[#737373]">
                {dayjs(record.ScheduleDate).format("HH:mm DD/MM/YYYY")}
              </span>
            )}
          </>
        );
      },
    },
    {
      title: "Hành động",
      key: "actions",
      width: 84,
      align: "center",
      render: (_value, record) => (
        <div className="flex items-center justify-center gap-2">
          <Tooltip title="Chỉnh sửa">
            <button
              type="button"
              aria-label={`Chỉnh sửa ${formatCode(record)}`}
              className="rounded p-1 text-[#0a0a0a] hover:bg-[#f5f5f5]"
              onClick={() =>
                router.push(
                  `/admin/config/notifications/add?id=${record.Id}`
                )
              }
            >
              <Pencil size={18} aria-hidden="true" />
            </button>
          </Tooltip>
          <Tooltip title="Xóa">
            <button
              type="button"
              aria-label={`Xóa ${formatCode(record)}`}
              className="rounded p-1 text-[#dc3e42] hover:bg-[#fff0f0]"
              onClick={() => remove(record)}
            >
              <Trash2 size={18} aria-hidden="true" />
            </button>
          </Tooltip>
        </div>
      ),
    },
  ];

  const applyFilters = () => {
    setSearchOptions((previous) => ({
      ...previous,
      search: searchText.trim() || undefined,
      CategoryName: selectedCategory,
      Status: selectedStatus,
      pageIndex: 1,
    }));
  };

  const resetFilters = () => {
    setSearchText("");
    setSelectedCategory(undefined);
    setSelectedStatus(undefined);
    setSearchOptions({
      OriginNoti: true,
      pageIndex: 1,
      pageSize: 10,
    });
  };

  return (
    <main className="min-h-full bg-[#fbfbfd] p-4">
      <section
        aria-label="Bộ lọc thông báo"
        className="mb-4 grid grid-cols-1 gap-3 rounded-xl bg-white p-4 shadow-sm md:grid-cols-[1fr_1fr_1fr_auto_auto]"
      >
        <FilterField label="Mã">
          <Input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            onPressEnter={applyFilters}
            placeholder="Nhập"
            aria-label="Tìm theo mã thông báo"
          />
        </FilterField>
        <FilterField label="Danh mục">
          <Select
            allowClear
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={categories}
            placeholder="Chọn"
            aria-label="Lọc theo danh mục"
          />
        </FilterField>
        <FilterField label="Trạng thái hoạt động">
          <Select
            allowClear
            value={selectedStatus}
            onChange={setSelectedStatus}
            options={statuses}
            placeholder="Chọn"
            aria-label="Lọc theo trạng thái"
          />
        </FilterField>
        <Button
          type="primary"
          icon={<Search size={16} aria-hidden="true" />}
          className="notification-primary-btn !h-10"
          onClick={applyFilters}
        >
          Tìm kiếm
        </Button>
        <Tooltip title="Đặt lại bộ lọc">
          <Button
            aria-label="Đặt lại bộ lọc"
            className="!h-10 !w-10"
            icon={<RotateCcw size={16} aria-hidden="true" />}
            onClick={resetFilters}
          />
        </Tooltip>
      </section>

      <section className="px-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="m-0 text-2xl font-bold text-[#0a0a0a]">
            QUẢN LÝ THÔNG BÁO
          </h1>
          <Button
            type="primary"
            icon={<Plus size={16} aria-hidden="true" />}
            className="notification-primary-btn"
            onClick={() => router.push("/admin/config/notifications/add")}
          >
            Thêm mới
          </Button>
        </div>

        {error ? (
          <div
            className="rounded-lg border border-[#fecaca] bg-[#fff7f7] p-4 text-sm text-[#b42318]"
            role="alert"
          >
            Không tải được danh sách thông báo.{" "}
            <button
              type="button"
              className="font-semibold underline"
              onClick={() => void mutate()}
            >
              Thử lại
            </button>
          </div>
        ) : (
          <div className="notification-admin-table">
            <TableBase<INotiResponse>
              data={data?.data ?? []}
              cols={columns}
              total={data?.totalRow ?? 0}
              loading={isLoading}
              searchOptions={searchOptions}
              useCustomPagination
              customPaginationLabels={{
                pageCount: (current, total) => `${current} của ${total} Trang`,
              }}
              onPageIndexChange={(pageIndex, pageSize) =>
                setSearchOptions((previous) => ({
                  ...previous,
                  pageIndex,
                  pageSize,
                }))
              }
              scrollY={520}
              scrollX={1300}
            />
          </div>
        )}
      </section>
    </main>
  );
}
