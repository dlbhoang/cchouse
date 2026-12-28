"use client";

import { Alert } from "antd";
import dayjs from "dayjs";
import Link from "next/link";
import { AppRoutes } from "@/lib/core/configs/appRoutes";
import propVerifyApi from "@/services/property/propVerifyApi";

/** Báo vì sao danh sách chỉ còn nguồn của mình; việc chặn nằm ở API. */
export default function PropVerifyLockAlert({ showLink = true }: { showLink?: boolean }) {
  const status = propVerifyApi.useMe().data?.data;
  if (!status?.Locked) return null;

  return (
    <Alert
      type="warning"
      showIcon
      className="!mb-3"
      message="Nguồn tổng đang khóa, bạn chỉ xem được nguồn của mình"
      description={
        <>
          Ngày {dayjs(status.DebtDate).format("DD/MM")} còn thiếu{" "}
          {status.DebtMissing} cuộc gọi xác minh. Gọi bù đủ là mở lại ngay.{" "}
          {showLink && (
            <Link href={AppRoutes.propVerify.url} className="underline">
              Mở danh sách cần gọi
            </Link>
          )}
        </>
      }
    />
  );
}
