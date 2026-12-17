import { Image, message, Space } from "antd";
import type { GetProps } from "antd";
import { Copy, Crop, Download, FlipHorizontal2, RotateCcw, RotateCw, ZoomIn, ZoomOut } from "lucide-react";

import type { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import imagesApi from "@/services/api/imagesApi";
import type { ViewTransform } from "./image-crop-dialog";
import { viewUrl } from "@/lib/core/utils/paperUrl";

type Preview = Exclude<GetProps<typeof Image.PreviewGroup>["preview"], boolean | undefined>;

async function downloadImages(images: IMyUploadFile[]) {
  const blobNames = images.map((e) => e.blobName).filter((x): x is string => !!x);
  if (blobNames.length === 0) {
    message.warning("Không tìm thấy files tải xuống");
    return;
  }
  const hide = message.loading({ content: "Đang tạo file tải xuống...", key: "download-images", duration: 0 });
  try {
    const blob = (await imagesApi.download(blobNames)) as unknown as Blob;
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = blobNames.length === 1 ? blobNames[0].split("/").pop() || "file" : "hinh-anh.zip";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    message.success("Tải xuống thành công!");
  } catch {
    // axios interceptor đã báo lỗi.
  } finally {
    hide();
  }
}

async function copyImageLink(src: string) {
  try {
    // clipboard chỉ có trên HTTPS hoặc localhost.
    await navigator.clipboard.writeText(new URL(src, window.location.origin).href);
    message.success("Đã sao chép liên kết ảnh");
  } catch {
    message.error("Trình duyệt không cho phép sao chép");
  }
}

/** Thanh công cụ + dải ảnh nhỏ cho Image.PreviewGroup, dùng chung theo bản vẽ. */
export const previewProps = (
  images: IMyUploadFile[],
  onCrop?: (image: IMyUploadFile, transform: ViewTransform) => void,
): Preview => ({
  // Số trang nằm trong thanh công cụ.
  countRender: () => null,
  toolbarRender: (_, { transform, actions, current, total, image }) => {
    const { scale, rotate, flipX, flipY } = transform;
    return (
    <>
      <Space size={12} className="toolbar-wrapper">
        <Download size={20} aria-label="Tải xuống" onClick={() => void downloadImages(images)} />
        <FlipHorizontal2 size={20} style={{ transform: "rotate(90deg)" }} onClick={actions.onFlipY} />
        <FlipHorizontal2 size={20} onClick={actions.onFlipX} />
        <RotateCcw size={20} onClick={actions.onRotateLeft} />
        <RotateCw size={20} onClick={actions.onRotateRight} />
        <Copy size={20} aria-label="Sao chép liên kết ảnh" onClick={() => void copyImageLink(viewUrl(image.url))} />
        <ZoomOut
          size={20}
          aria-disabled={scale === 1}
          className={scale === 1 ? "is-disabled" : undefined}
          onClick={() => scale !== 1 && actions.onZoomOut()}
        />
        <ZoomIn
          size={20}
          aria-disabled={scale === 50}
          className={scale === 50 ? "is-disabled" : undefined}
          onClick={() => scale !== 50 && actions.onZoomIn()}
        />
        {onCrop && images[current] && (
          <button type="button" className="preview-crop" onClick={() => onCrop(images[current], { rotate, flipX, flipY })}>
            <Crop size={16} /> Cắt ảnh
          </button>
        )}
        <span className="preview-count">{current + 1} / {total}</span>
      </Space>
      {images.length > 1 && (
        <div className="preview-thumbnails">
          {images.map((item, index) => (
            <button
              key={item.uid}
              type="button"
              aria-label={`Xem ảnh ${index + 1}`}
              aria-current={index === current}
              onClick={() => actions.onActive?.(index - current)}
            >
              <img src={viewUrl(item.url)} alt="" />
            </button>
          ))}
        </div>
      )}
    </>
    );
  },
});
