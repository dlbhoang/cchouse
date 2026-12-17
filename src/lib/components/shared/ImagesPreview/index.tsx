import { Image, Space } from "antd";
import { useState } from "react";
import type { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import type { Direction } from "@/lib/types/common";
import CardImageHorizontal from "../card/image/horizontal";
import ImageCard from "../ImageCard";
import ImageCropDialog, { type ViewTransform } from "./image-crop-dialog";
import { previewProps } from "./preview-toolbar";

type Props = {
  images: IMyUploadFile[];
  imgWidth: number;
  isPreviewVisible?: boolean;
  hidden?: boolean;
  mode?: Direction;
  onPreviewVisible?: (visible: boolean) => void;
  onDelete?: (uid: string) => void;
  onCrop?: (uid: string, file: File) => Promise<void>;
  removeOnly?: boolean;
};

const ImagesPreview = ({
  isPreviewVisible,
  onPreviewVisible,
  hidden,
  images,
  mode = "vertical",
  imgWidth,
  onDelete,
  onCrop,
  removeOnly,
}: Props) => {
  const [cropTarget, setCropTarget] = useState<{ image: IMyUploadFile; transform: ViewTransform }>();
  const [visible, setVisible] = useState(false);

  // Ensure images is always an array
  const imagesList = Array.isArray(images) ? images : [];

  const openCrop = (image: IMyUploadFile, transform: ViewTransform) => {
    setVisible(false);
    onPreviewVisible?.(false);
    // Preview Antd đóng sau animation; mở crop sau đó kẻo overlay che ảnh.
    window.setTimeout(() => setCropTarget({ image, transform }), 0);
  };

  return (
    <>
      <Image.PreviewGroup
        fallback="/images/image-unavailable.svg"
        preview={{
          visible: isPreviewVisible ?? visible,
          onVisibleChange: (next) => {
            setVisible(next);
            onPreviewVisible?.(next);
          },
          ...previewProps(imagesList, onCrop ? openCrop : undefined),
        }}
      >
        <Space wrap align="center" style={{ display: hidden ? "none" : "flex" }}>
          {mode === "vertical"
            ? imagesList.map((e) => (
                <ImageCard
                  key={e.uid}
                  model={e}
                  preview
                  onDelete={onDelete}
                  removeOnly={removeOnly}
                  onClick={() => {}}
                />
              ))
            : imagesList.map((e) => (
                <CardImageHorizontal
                  key={e.uid}
                  image={e}
                  onDelete={onDelete}
                  preview
                  onClick={() => {}}
                />
              ))}
        </Space>
      </Image.PreviewGroup>
      <ImageCropDialog
        image={cropTarget?.image}
        transform={cropTarget?.transform}
        onCancel={() => setCropTarget(undefined)}
        onApply={async (file) => {
          if (!cropTarget || !onCrop) return;
          await onCrop(cropTarget.image.uid, file);
          setCropTarget(undefined);
        }}
      />
    </>
  );
};

export default ImagesPreview;
