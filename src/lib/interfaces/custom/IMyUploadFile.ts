import { UploadFile } from 'antd/es/upload';

export interface IMyUploadFile extends UploadFile {
  createdBy?: string;
  createdDate?: string;
  updatedBy?: string;
  updatedDate?: string;
  blobName?: string;
  // Ảnh tin quá 3 tháng: URL thường chỉ còn bản đóng dấu "HÌNH QUÁ HẠN".
  isExpired?: boolean;
  uploadedAt?: string;
}
