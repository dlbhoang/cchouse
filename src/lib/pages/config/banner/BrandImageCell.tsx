"use client";
import { Button, Image, Modal, Popconfirm, Space, Tag, Upload, message } from "antd";
import { useState } from "react";

import bannerApi, { type IBanner } from "@/services/api/bannerApi";
import type { EBrandSlot } from "@/services/api/bannerSlots";

type Props = { slot: EBrandSlot; name: string; size: string; original: string; row?: IBanner; onChanged: () => Promise<unknown> };

const MAX_MB = 3; // trang nào cũng tải logo, tệp lớn làm chậm cả trang

/** Ảnh thu nhỏ, bấm vào để xem lớn. Nền xám để logo trắng vẫn nhìn thấy. */
export const Thumb = ({ src, alt }: { src: string; alt: string }) => (
  <Image src={src} alt={alt} width={72} height={40} loading="lazy" style={{ objectFit: "contain", background: "#8a94a6" }} />
);

/** Đổi một logo / ảnh đăng nhập: mỗi vị trí chỉ có một dòng, thay ảnh thì sửa dòng đó. */
export default function BrandImageCell({ slot, name, size, original, row, onChanged }: Props) {
  const [busy, setBusy] = useState(false);
  const custom = row?.IsActive ? row : undefined;

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await action();
    } catch {
      // axios interceptor đã báo cả thành công lẫn lỗi
    } finally {
      await onChanged().catch(() => {});
      setBusy(false);
    }
  };

  const replace = async (file: File) => {
    const fd = new FormData();
    fd.append("Image", file);
    fd.append("Slot", String(slot));
    fd.append("DisplayOrder", "0");
    if (!row) return bannerApi.create(fd);
    fd.append("Id", String(row.Id));
    await bannerApi.update(row.Id, fd);
    if (!row.IsActive) await bannerApi.toggle(row.Id);
  };

  const pick = async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return message.error("Chỉ nhận ảnh JPG, PNG hoặc WEBP");
    if (file.size > MAX_MB * 1024 * 1024) return message.error(`Ảnh tối đa ${MAX_MB}MB`);
    const bitmap = await createImageBitmap(file).catch(() => null);
    if (!bitmap) return message.error("Không đọc được ảnh, vui lòng chọn ảnh khác");
    const picked = `${bitmap.width} × ${bitmap.height} px`;
    bitmap.close();

    const url = URL.createObjectURL(file);
    Modal.confirm({
      title: `Đổi ${name}?`,
      content: (
        <>
          <img src={url} alt="Ảnh vừa chọn" style={{ maxWidth: "100%", maxHeight: 220, background: "#8a94a6", padding: 8, margin: "8px 0" }} />
          <div>Ảnh vừa chọn: <b>{picked}</b>. Nên dùng: <b>{size}</b>.</div>
          <div>Ảnh mới thay cho mọi người dùng, chậm nhất khoảng 2 phút.</div>
        </>
      ),
      okText: "Đổi ảnh",
      cancelText: "Hủy",
      afterClose: () => URL.revokeObjectURL(url),
      onOk: () => run(() => replace(file)),
    });
  };

  return (
    <Space wrap>
      <Thumb src={custom?.ImageUrl ?? original} alt={name} />
      {!custom && <Tag>Ảnh gốc</Tag>}
      <Upload accept="image/jpeg,image/png,image/webp" showUploadList={false} beforeUpload={(file) => { void pick(file); return false; }}>
        <Button size="small" loading={busy} aria-label={`Đổi ${name}`}>Đổi ảnh</Button>
      </Upload>
      {custom && (
        <Popconfirm title="Quay về ảnh gốc?" okText="Đồng ý" cancelText="Hủy" onConfirm={() => run(() => bannerApi.toggle(custom.Id))}>
          <Button size="small" type="link" disabled={busy}>Dùng ảnh gốc</Button>
        </Popconfirm>
      )}
    </Space>
  );
}
