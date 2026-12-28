"use client";

import { Alert, Button, Input, Modal, Progress, Space, Tag, Typography } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import { Phone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import TableBase from "@/lib/components/shared/TableBase";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import propertyApi from "@/services/api/property/propertyApi";
import propVerifyApi, {
  EVerifyResult,
  type IVerifyDue,
  verifyResultOptions,
} from "@/services/property/propVerifyApi";
import PropVerifyLockAlert from "./lock-alert";

export default function DueTab() {
  const [paging, setPaging] = useState({ pageIndex: 1, pageSize: 20 });
  const status = propVerifyApi.useMe().data?.data;
  const { data, isLoading } = propVerifyApi.useDue(paging.pageIndex, paging.pageSize);
  const [phones, setPhones] = useState<Record<number, string[]>>({});
  const [busyId, setBusyId] = useState<number>();
  const [picked, setPicked] = useState<{ row: IVerifyDue; result: EVerifyResult }>();
  const [note, setNote] = useState("");

  const call = async (id: number) => {
    setBusyId(id);
    try {
      const { data: revealed } = await propertyApi.revealPhone(id);
      setPhones((old) => ({ ...old, [id]: revealed.Phones }));
    } catch {
      // axiosClient đã báo lỗi.
    } finally {
      setBusyId(undefined);
    }
  };

  const save = async () => {
    if (!picked) return;
    setBusyId(picked.row.Id);
    try {
      await propVerifyApi.record(picked.row.Id, picked.result, note.trim() || undefined);
      setPicked(undefined);
      // Dòng cuối của trang cuối vừa gọi xong thì lùi một trang.
      if (data?.data.length === 1 && paging.pageIndex > 1)
        setPaging((old) => ({ ...old, pageIndex: old.pageIndex - 1 }));
      await propVerifyApi.refresh();
    } catch {
      // axiosClient đã báo lỗi; giữ hộp thoại để sửa.
    } finally {
      setBusyId(undefined);
    }
  };

  const columns: ColumnsType<IVerifyDue> = [
    {
      title: "Bất động sản",
      width: 220,
      render: (_, row) => (
        <Link href={`${AppRoutes.property.url}/${row.Id}`}>
          #{row.Id} · {row.Address}
        </Link>
      ),
    },
    { title: "Giá", dataIndex: "DisplayPrice", width: 85 },
    { title: "Chủ nhà", dataIndex: "CustomerName", width: 115 },
    {
      title: "Xác minh lần cuối",
      width: 135,
      render: (_, row) => (
        <>
          {dayjs(row.LastVerifiedAt).format("DD/MM/YYYY")}
          {row.NoAnswerCount > 0 && (
            <Tag color="orange" className="!ml-1">
              {row.NoAnswerCount} lần không nghe
            </Tag>
          )}
        </>
      ),
    },
    {
      title: "Điện thoại",
      width: 200,
      render: (_, row) =>
        phones[row.Id] ? (
          <Space direction="vertical" size={0}>
            {phones[row.Id].map((phone) => (
              <a key={phone} href={`tel:${phone}`}>
                {phone}
              </a>
            ))}
          </Space>
        ) : (
          <Space>
            <span>{row.CustomerPhone.join(", ")}</span>
            <Button
              size="small"
              type="primary"
              icon={<Phone size={13} />}
              loading={busyId === row.Id}
              onClick={() => call(row.Id)}
            >
              Gọi
            </Button>
          </Space>
        ),
    },
    {
      title: "Kết quả gọi",
      width: 270,
      render: (_, row) =>
        phones[row.Id] ? (
          <Space wrap size={6}>
            {verifyResultOptions.map((option) => (
              <Button
                key={option.value}
                size="small"
                onClick={() => {
                  setNote("");
                  setPicked({ row, result: option.value });
                }}
              >
                {option.label}
              </Button>
            ))}
          </Space>
        ) : (
          <Typography.Text type="secondary">Bấm Gọi trước khi chọn kết quả</Typography.Text>
        ),
    },
  ];

  const needNote = picked?.result === EVerifyResult.SaiSo;
  const wipes = picked?.result === EVerifyResult.DaBan;

  return (
    <>
      <PropVerifyLockAlert showLink={false} />
      {status && (
        <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="w-64">
            Hôm nay: <b>{status.Done}/{status.Target}</b> cuộc
            <Progress
              percent={status.Target ? Math.min(100, Math.round((status.Done / status.Target) * 100)) : 100}
              showInfo={false}
              size="small"
            />
          </div>
          <span>Đang chờ gọi: <b>{status.DueCount}</b> căn</span>
          {status.DebtMissing > 0 && status.DebtDate && (
            <span>
              Còn nợ ngày {dayjs(status.DebtDate).format("DD/MM")}: <b>{status.DebtMissing}</b> cuộc (tính trước)
            </span>
          )}
          {status.Exempt && <Tag>Vai trò được miễn hạn chế</Tag>}
        </div>
      )}
      <TableBase
        data={data?.data ?? []}
        cols={columns}
        total={data?.totalRow ?? 0}
        loading={isLoading}
        searchOptions={paging}
        onPageIndexChange={(pageIndex, pageSize) => setPaging({ pageIndex, pageSize })}
        scrollX={1025}
        mobileCards
      />
      <Modal
        open={!!picked}
        title={`Ghi kết quả: ${verifyResultOptions.find((x) => x.value === picked?.result)?.label ?? ""}`}
        okText="Lưu kết quả"
        cancelText="Đóng"
        okButtonProps={{ danger: wipes, disabled: needNote && !note.trim() }}
        confirmLoading={busyId !== undefined && busyId === picked?.row.Id}
        onOk={save}
        onCancel={() => setPicked(undefined)}
      >
        <p>{picked?.row.Address}</p>
        {wipes && (
          <Alert
            type="warning"
            showIcon
            className="!my-3"
            message="Căn này sẽ chuyển sang Đã giao dịch: ghi chú và hình ảnh của căn bị xóa, số điện thoại bị ẩn."
          />
        )}
        <Input.TextArea
          aria-label="Ghi chú cuộc gọi"
          rows={3}
          maxLength={500}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={needNote ? "Bắt buộc: số này sai thế nào?" : "Ghi chú (không bắt buộc)"}
        />
      </Modal>
    </>
  );
}
