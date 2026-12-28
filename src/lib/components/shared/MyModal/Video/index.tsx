import { Modal as LucideModal } from "@/lib/components/antd-lucide";
import { Video } from "lucide-react";
import { useState } from "react";

import ReactPlayer from "react-player";

import { NotiBase } from "../../NotiBase";

const VideoPreview = ({
  isMobile,
  videoUrl,
}: {
  isMobile: boolean;
  videoUrl: string;
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div role="alert" className="p-6 text-center text-slate-600">
        Không thể tải video. Kiểm tra đường dẫn hoặc tải lại tệp video.
      </div>
    );
  }

  return (
    <ReactPlayer
      width={isMobile ? 350 : undefined}
      url={videoUrl}
      controls
      onError={() => setFailed(true)}
    />
  );
};

export const openVideoModal = (isMobile: boolean, videoUrl?: string) =>
  videoUrl
    ? LucideModal.info({
        icon: <Video size={16} />,
        width: 750,
        centered: true,
        title: "Video",
        content: videoUrl.split("|").map((url) => (
          <VideoPreview key={url} isMobile={isMobile} videoUrl={url} />
        )),
        footer: null,
        maskClosable: true,
      })
    : NotiBase("error", "Không tìm thấy video");
