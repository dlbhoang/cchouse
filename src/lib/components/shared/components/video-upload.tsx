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
        {fileList && fileList.length > 0 && (
          <ReactPlayer
            width={350}
            url={fileList[0]?.url || fileList[0]?.response?.data?.[0]}
            controls
          />
        )}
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
        {fileList && fileList.length > 0 && (
          <Button onClick={() => onDelete?.(fileList[0].uid)}>Xoá</Button>
        )}
      </Space>
    </Space>
  );
};

export default VideoUpload;
