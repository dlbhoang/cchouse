import { useEffect, useState } from "react";

import type { ETableName } from "@/lib/core/enum";
import imagesApi, { type IFileUploadResponse } from "@/services/api/imagesApi";

export const useFetchImages = ({
  contentId,
  TableName: tableName,
}: {
  contentId: number;
  TableName: ETableName;
}) => {
  const [images, setImages] = useState<IFileUploadResponse[]>([]);

  useEffect(() => {
    // Chưa có Id (vd: đang chờ dữ liệu BĐS) thì không gọi API ảnh rỗng.
    if (!(contentId > 0)) {
      setImages([]);
      return;
    }
    const fetch = async () => {
      const response = await imagesApi.get({
        ContentId: contentId,
        TableName: tableName,
      });
      setImages(response.data);
    };
    fetch();
  }, [contentId, tableName]);
  return images;
};
