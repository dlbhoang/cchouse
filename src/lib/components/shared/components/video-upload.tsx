import { Upload as LucideUpload } from "lucide-react";

import { Button, Space, Upload, type UploadProps } from "antd";
import ReactPlayer from "react-player";
import { fileServices } from "@/services/api/services/fileServices";

type UploadModel = {
  TableName: number;
  Resize?: boolean;
  Watermark?: boolean;
  Type?: string;
};

type Props = {
  text?: string;
  buttonIcon?: React.ReactNode;
  model: UploadModel;
  onDelete?: (uid: string) => void;
} & UploadProps;

const VideoUpload = ({
  text,
  buttonIcon,
  maxCount,
  fileList,
  model,
  onDelete,
  ...props
}: Props) => {
  return (
    <Space wrap align="center">
      <Space direction="vertical" wrap>
        {fileList?.map((file) => (
          <Space key={file.uid} direction="vertical">
            <ReactPlayer
              width={350}
              url={file.url || file.response?.data?.[0]}
              controls
            />
            <Button onClick={() => onDelete?.(file.uid)}>Xoá</Button>
          </Space>
        ))}
        <Upload
          maxCount={maxCount}
          fileList={fileList}
          name="files" // name payload in FormData
          data={model}
          beforeUpload={fileServices.beforeUpload}
          {...props}
        >
          <Button icon={buttonIcon ?? <LucideUpload size={16} />}>{text ?? "Tải video lên"}</Button>
        </Upload>
      </Space>
    </Space>
  );
};

export default VideoUpload;
