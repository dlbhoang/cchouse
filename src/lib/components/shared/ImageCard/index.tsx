import { Card, Checkbox, Image, Space, Spin, Tooltip, Typography } from "antd";
import { Trash2Icon, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import { useAdminContext } from "@/lib/stored";
import { FormatDate } from "../../../core/utils/myFormat";
import { viewUrl } from "@/lib/core/utils/paperUrl";

const { Text } = Typography;
const { Meta } = Card;

const getResponseImagePath = (response: IMyUploadFile["response"]) => {
  const data: unknown = response?.data;
  if (!Array.isArray(data)) return undefined;

  const first = data[0] as unknown;
  if (typeof first === "string") return first;
  if (
    typeof first === "object" &&
    first !== null &&
    "Path" in first &&
    typeof first.Path === "string"
  ) {
    return first.Path;
  }
  return undefined;
};

type Props = {
  model: IMyUploadFile;
  preview?: boolean;
  onDelete?: (uid: string) => void;
  onSelect?: (uid: string, checked: boolean) => void;
  onClick: () => void;
  /** Ô ảnh theo bản vẽ form thêm nhân sự: chỉ có nút X. */
  removeOnly?: boolean;
};
const ImageCard = ({ model, preview, onDelete, onSelect, onClick, removeOnly }: Props) => {
  const { smallScreen } = useAdminContext();
  const textColor = onDelete ? undefined : "warning";
  const responseImagePath = getResponseImagePath(model.response);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string>();

  useEffect(() => {
    if (model.url || model.thumbUrl || responseImagePath || !model.originFileObj) {
      setLocalPreviewUrl(undefined);
      return;
    }

    const url = URL.createObjectURL(model.originFileObj);
    setLocalPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [model.originFileObj, model.thumbUrl, model.url, responseImagePath]);

  const imageSrc = viewUrl(
    model.url ?? model.thumbUrl ?? responseImagePath ?? localPreviewUrl);

  const ImageButton = (
    <div style={{ position: "relative" }}>
      <Image
        src={imageSrc}
        alt={model.uid}
        width={80}
        height={80}
        loading="lazy"
        decoding="async"
        style={{ padding: 5 }}
        onClick={onClick}
        preview={preview ?? false}
      />
      {onDelete && (
        <Tooltip title="Xóa">
          <Button
            type="button"
            size="icon-sm"
            variant="outline"
            className="rounded-full absolute top-1 right-1"
            onClick={() => onDelete(model.uid)}
          >
            <Trash2Icon />
          </Button>
        </Tooltip>
      )}
    </div>
  );
  if (removeOnly) {
    return (
      <Spin spinning={model.status === "uploading"}>
        <div className="relative w-24">
          <Image src={imageSrc} alt={model.name || model.uid} width={96} height={96} className="rounded-2xl object-cover" onClick={onClick} preview={preview ?? false} />
          {onDelete && (
            <button type="button" aria-label={`Xóa ảnh ${model.name || model.uid}`} onClick={() => onDelete(model.uid)} className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full border border-[#e5e5e5] bg-white text-[#0a0a0a] shadow-sm">
              <X size={16} />
            </button>
          )}
          {model.createdBy && model.createdDate && (
            <div className="mt-2 text-sm leading-5">
              {model.createdBy}
              <div className="text-[#a1a1aa]">{FormatDate(model.createdDate)}</div>
            </div>
          )}
        </div>
      </Spin>
    );
  }

  if (smallScreen) return ImageButton;

  return (
    <Spin spinning={model.status === "uploading"}>
      <Card
        style={{ width: 120 }}
        cover={
          <Image
            src={imageSrc}
            alt={model.status === "uploading" ? undefined : model.uid}
            height={100}
            loading="lazy"
            decoding="async"
            onClick={onClick}
            preview={preview ?? false}
          />
        }
        size="small"
      >
        {model.createdBy && model.createdDate && (
          <Meta
            avatar={
              onSelect && (
                <Checkbox
                  onChange={(e) => onSelect(model.uid, e.target.checked)}
                />
              )
            }
            title={
              <Text
                type={textColor}
                style={{ fontSize: 11, whiteSpace: "wrap" }}
              >
                {model.createdBy}
              </Text>
            }
            description={
              <Text type={textColor || "secondary"} style={{ fontSize: 10 }}>
                {FormatDate(model.createdDate)}
              </Text>
            }
          />
        )}

        {onDelete && (
          <Space
            style={{
              position: "absolute",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              top: 5,
              right: 5,
            }}
          >
            <Tooltip title="Xóa">
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                className="rounded-full"
                onClick={() => onDelete(model.uid)}
              >
                <Trash2Icon />
              </Button>
            </Tooltip>
          </Space>
        )}
      </Card>
    </Spin>
  );
};

export default ImageCard;
