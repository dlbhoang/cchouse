import { Space, Upload, type UploadProps } from "antd";
import type { UploadChangeParam } from "antd/es/upload/interface";
import { PlusCircleIcon } from "lucide-react";
import type { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import { fileServices } from "@/services/api/services/fileServices";
import ImagesPreview from "../ImagesPreview";

type UploadModel = {
  TableName: number;
  resize?: boolean;
  watermark?: boolean;
};

type Props = {
  model: UploadModel;
  onDelete?: (uid: string) => void;
  buttonText?: string;
  buttonIcon?: React.ReactNode;
  removeOnly?: boolean;
} & UploadProps;

const AppUpload = ({
  maxCount,
  fileList,
  model,
  onDelete,
  onChange,
  buttonText = "Tải ảnh",
  buttonIcon,
  removeOnly,
  ...props
}: Props) => {

  const uploadButton = (
    <div className="flex flex-col items-center gap-2">
      {buttonIcon ?? <PlusCircleIcon className="size-4" />}
      <span>{buttonText}</span>
    </div>
  );

  // Ensure fileList is always an array for safe operations
  const fileListArray = Array.isArray(fileList) ? fileList : [];

  const uploadReplacement = async (uid: string, file: File) => {
    if (!onChange) return;
    const current = fileListArray.find((item) => item.uid === uid);
    // Ảnh nguồn là ảnh đã lưu trên server (đã được đóng dấu): cắt/xoay lại mà đóng dấu nữa sẽ ra 2 watermark.
    const source = current?.url ?? current?.thumbUrl ?? current?.response?.data?.[0];
    const sourcePath = typeof source === "string" ? source : source?.Path;
    const watermark = /^https?:\/\//.test(sourcePath ?? "") ? false : model.watermark;
    const [url] = await fileServices.uploadOriginImages(
      [file],
      model.TableName,
      model.resize,
      watermark,
    );
    if (!url) throw new Error("Không lưu được ảnh đã chỉnh sửa.");

    const nextFiles = fileListArray.map((current) =>
      current.uid === uid
        ? {
            ...current,
            name: file.name,
            size: file.size,
            type: file.type,
            url,
            thumbUrl: url,
            originFileObj: undefined,
            response: undefined,
            status: "done" as const,
          }
        : current,
    );
    const replacement = nextFiles.find((item) => item.uid === uid);
    if (replacement) {
      onChange({
        file: replacement,
        fileList: nextFiles,
      } as UploadChangeParam);
    }
  };

  return (
    <Space wrap align="center">
      {fileListArray.length > 0 && (
        <ImagesPreview
          images={fileListArray as IMyUploadFile[]}
          imgWidth={120}
          onDelete={onDelete}
          removeOnly={removeOnly}
          onCrop={onChange ? uploadReplacement : undefined}
        />
      )}
      <Upload
        listType="picture-card"
        maxCount={maxCount}
        fileList={fileListArray}
        name="files" // name payload in FormData
        data={model}
        beforeUpload={fileServices.beforeUpload}
        onChange={onChange}
        {...props}
      >
        {maxCount && fileListArray.length >= maxCount ? null : uploadButton}
      </Upload>
    </Space>
  );
};

export default AppUpload;
