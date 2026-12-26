"use client";

import { Alert, Button, Modal } from "antd";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { appZoom } from "@/lib/core/utils/app-zoom";
import type { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import { createCropRect, toNaturalCropRect, type CropPoint, type CropRect } from "./crop-geometry";
import { viewUrl } from "@/lib/core/utils/paperUrl";

export type ViewTransform = { rotate: number; flipX: boolean; flipY: boolean };

const isTransformed = (t?: ViewTransform) => !!t && (t.rotate % 360 !== 0 || t.flipX || t.flipY);

// Vẽ lại ảnh theo đúng góc xoay / lật đang xem, thứ tự giống CSS của trình xem (lật rồi xoay).
const renderTransformed = async (path: string, { rotate, flipX, flipY }: ViewTransform, type: string) => {
  const source = new window.Image();
  source.crossOrigin = "anonymous";
  source.src = path;
  await source.decode();

  const quarterTurn = Math.abs(rotate) % 180 === 90;
  const canvas = document.createElement("canvas");
  canvas.width = quarterTurn ? source.naturalHeight : source.naturalWidth;
  canvas.height = quarterTurn ? source.naturalWidth : source.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Không thể xử lý ảnh trên trình duyệt này.");

  context.translate(canvas.width / 2, canvas.height / 2);
  context.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  context.rotate((rotate * Math.PI) / 180);
  context.drawImage(source, -source.naturalWidth / 2, -source.naturalHeight / 2);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => (result ? resolve(result) : reject(new Error("Không thể tạo ảnh đã xoay."))), type, 0.92);
  });
};

type Props = {
  image?: IMyUploadFile;
  transform?: ViewTransform;
  onCancel: () => void;
  onApply: (file: File) => Promise<void>;
};

const getImagePath = (image: IMyUploadFile) => {
  const response = image.response?.data;
  const first = Array.isArray(response) ? response[0] : undefined;
  const responsePath =
    typeof first === "string"
      ? first
      : first && typeof first === "object" && "Path" in first
        ? first.Path
        : undefined;

  const path = viewUrl(image.url ?? image.thumbUrl ?? responsePath);
  return path && /^https?:\/\//.test(path) ? `/api/image-proxy?url=${encodeURIComponent(path)}` : path;
};

const ImageCropDialog = ({ image, transform, onCancel, onApply }: Props) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<CropPoint | undefined>(undefined);
  const [imagePath, setImagePath] = useState<string>();
  const [crop, setCrop] = useState<CropRect>();
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCrop(undefined);
    setError(undefined);
    if (!image) {
      setImagePath(undefined);
      return;
    }

    const sourceFile = image.originFileObj;
    const path = getImagePath(image);
    if (!path && !sourceFile) {
      setImagePath(undefined);
      setError("Không tìm thấy tệp ảnh để cắt.");
      return;
    }

    const urls: string[] = [];
    let active = true;
    const load = async () => {
      let next = path;
      if (!next && sourceFile) urls.push((next = URL.createObjectURL(sourceFile)));
      if (next && transform && isTransformed(transform)) {
        const blob = await renderTransformed(next, transform, image.type === "image/png" ? "image/png" : "image/jpeg");
        urls.push((next = URL.createObjectURL(blob)));
      }
      if (active) setImagePath(next);
    };
    setImagePath(undefined);
    load().catch(() => {
      if (active) setError("Không thể tải ảnh để cắt. Hãy kiểm tra URL ảnh và quyền truy cập ảnh.");
    });
    return () => {
      active = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [image, transform]);

  // Khung cắt vẽ bằng style px: đổi toạ độ màn hình về px của style khi app đang zoom.
  const cssBounds = (el?: HTMLElement | null) => {
    const r = el?.getBoundingClientRect();
    const z = appZoom();
    return r && { left: r.left / z, top: r.top / z, width: r.width / z, height: r.height / z };
  };

  const pointFromEvent = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = cssBounds(imageRef.current);
    if (!bounds) return undefined;

    const zoom = appZoom();
    return {
      x: event.clientX / zoom - bounds.left,
      y: event.clientY / zoom - bounds.top,
    };
  };

  const updateCrop = (point: CropPoint) => {
    if (!dragStart.current || !imageRef.current) return;
    const bounds = cssBounds(imageRef.current);
    if (!bounds) return;
    setCrop(
      createCropRect(
        dragStart.current,
        point,
        bounds.width,
        bounds.height,
      ),
    );
  };

  const startCrop = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const point = pointFromEvent(event);
    if (!point) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = point;
    setError(undefined);
    updateCrop(point);
  };

  const moveCrop = (event: PointerEvent<HTMLDivElement>) => {
    const point = pointFromEvent(event);
    if (dragStart.current && point) updateCrop(point);
  };

  const finishCrop = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const point = pointFromEvent(event);
    if (point) updateCrop(point);
    dragStart.current = undefined;
  };

  const applyCrop = async () => {
    const source = imageRef.current;
    const bounds = cssBounds(source);
    if (!image || !source || !bounds || (!crop && !isTransformed(transform))) return;

    const naturalCrop = toNaturalCropRect(
      crop ?? { x: 0, y: 0, width: bounds.width, height: bounds.height },
      bounds.width,
      bounds.height,
      source.naturalWidth,
      source.naturalHeight,
    );
    if (!naturalCrop) {
      setError("Vùng cắt không hợp lệ. Hãy kéo chọn lại vùng ảnh.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = naturalCrop.sw;
    canvas.height = naturalCrop.sh;
    const context = canvas.getContext("2d");
    if (!context) {
      setError("Không thể xử lý ảnh trên trình duyệt này.");
      return;
    }

    const outputType =
      image.type === "image/png" ? "image/png" : "image/jpeg";
    if (outputType === "image/jpeg") {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(
      source,
      naturalCrop.sx,
      naturalCrop.sy,
      naturalCrop.sw,
      naturalCrop.sh,
      0,
      0,
      canvas.width,
      canvas.height,
    );

    setSaving(true);
    setError(undefined);
    try {
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) =>
            result
              ? resolve(result)
              : reject(new Error("Không thể tạo ảnh đã cắt.")),
          outputType,
          0.92,
        );
      });
      const extension = outputType === "image/png" ? "png" : "jpg";
      const baseName = image.name.replace(/\.[^.]+$/, "") || "hinh-anh";
      await onApply(
        new File([blob], `${baseName}-crop.${extension}`, {
          type: outputType,
          lastModified: Date.now(),
        }),
      );
    } catch (applyError) {
      setError(
        applyError instanceof Error
          ? applyError.message
          : "Không thể lưu ảnh đã cắt. Vui lòng thử lại.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Cắt ảnh"
      open={Boolean(image)}
      zIndex={2000}
      getContainer={() => document.body}
      onCancel={saving ? undefined : onCancel}
      width={900}
      footer={[
        <Button key="cancel" disabled={saving} onClick={onCancel}>
          Hủy
        </Button>,
        <Button
          key="apply"
          type="primary"
          loading={saving}
          disabled={!imagePath || (!crop && !isTransformed(transform))}
          onClick={applyCrop}
        >
          Áp dụng
        </Button>,
      ]}
      keyboard={!saving}
      maskClosable={!saving}
    >
      <p className="mb-3 text-sm text-gray-500">
        Kéo trên ảnh để chọn vùng cần giữ lại.
      </p>
      {error && <Alert className="mb-3" type="error" showIcon message={error} />}
      {imagePath && (
        <div className="flex max-h-[calc(68*var(--app-vh))] min-h-64 items-center justify-center overflow-auto rounded-lg bg-neutral-900 p-4">
          <div
            ref={wrapperRef}
            className="relative inline-block max-w-full touch-none select-none"
            onPointerDown={startCrop}
            onPointerMove={moveCrop}
            onPointerUp={finishCrop}
            onPointerCancel={finishCrop}
          >
            <img
              ref={imageRef}
              src={imagePath}
              crossOrigin="anonymous"
              alt={image?.name ?? "Ảnh bất động sản"}
              onError={() => {
                setCrop(undefined);
                setError("Không thể tải ảnh để cắt. Hãy kiểm tra URL ảnh và quyền truy cập ảnh.");
              }}
              onLoad={() => setError(undefined)}
              draggable={false}
              className="block max-h-[calc(60*var(--app-vh))] max-w-full object-contain"
            />
            {crop && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute border-2 border-white"
                style={{
                  left: crop.x,
                  top: crop.y,
                  width: crop.width,
                  height: crop.height,
                  boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.45)",
                }}
              />
            )}
          </div>
        </div>
      )}
    </Modal>
  );
};

export default ImageCropDialog;
