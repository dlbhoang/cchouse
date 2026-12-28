import { Upload } from "antd";
import type { RcFile } from "antd/es/upload";
import Compressor from "compressorjs";
import jsQR from "jsqr";
import JSZip from "jszip";

import { UploadFile } from "antd/lib";
import { NotiBase } from "@/lib/components/shared/NotiBase";
import { IMyUploadFile } from "@/lib/interfaces/custom/IMyUploadFile";
import imagesApi, { IFileUploadResponse } from "../imagesApi";
import utilsApi from "../utilsApi";

const FILE_VALIDATION_RULES = {
  DOCUMENT: {
    allowedTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    maxSizeMB: 20,
  },
  IMAGE: {
    allowedTypes: ["image/jpeg", "image/png", "image/webp"],
    maxSizeMB: 8,
  },
  VIDEO: {
    allowedTypes: ["video/mp4"],
    maxSizeMB: 20,
  },
};

type ValidationConfig = {
  allowedTypes: readonly string[];
  maxSizeMB: number;
};

type UploadType =
  | "Property"
  | "Customer"
  | "Apartment"
  | "ApartmentUnit"
  | "User"
  | "UserPaper"
  | "Document"
  | "Notification"
  | "Feed"
  | "News";

type UploadResult = {
  newFiles: FormData;
  curFiles: string[];
};

const getImageMimeType = (fileName?: string): string => {
  const extension = fileName?.split("?")[0].split(".").pop()?.toLowerCase();
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "webp") return "image/webp";
  return "image/png";
};

const getImageExtension = (mimeType: string): string => {
  if (mimeType === "image/webp") return "webp";
  if (mimeType === "image/jpeg") return "jpg";
  return "png";
};

const validateFileUpload = (fileUpload: IMyUploadFile): boolean => {
  console.log("Validating file:", fileUpload.type, fileUpload.size);

  // Detect file type and get corresponding validation rules
  let validationRule: ValidationConfig | undefined;

  if (
    FILE_VALIDATION_RULES.DOCUMENT.allowedTypes.includes(fileUpload.type ?? "")
  ) {
    validationRule = FILE_VALIDATION_RULES.DOCUMENT;
  } else if (
    FILE_VALIDATION_RULES.IMAGE.allowedTypes.includes(fileUpload.type ?? "")
  ) {
    validationRule = FILE_VALIDATION_RULES.IMAGE;
  } else if (
    FILE_VALIDATION_RULES.VIDEO.allowedTypes.includes(fileUpload.type ?? "")
  ) {
    validationRule = FILE_VALIDATION_RULES.VIDEO;
  }

  if (!validationRule) {
    NotiBase("error", `Không hỗ trợ định dạng "${fileUpload.type}"`);
    return Upload.LIST_IGNORE as any;
  }

  const isValidSize =
    (fileUpload.size ?? 0) / 1024 / 1024 < validationRule.maxSizeMB;
  if (!isValidSize) {
    NotiBase("error", `Dung lượng <= ${validationRule.maxSizeMB}MB!`);
  }

  return isValidSize || (Upload.LIST_IGNORE as any);
};

const getBase64 = (file: RcFile): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

const compressImage = (file: File): Promise<File> => {
  const compress = (
    source: File,
    quality: number,
    maxWidth: number
  ): Promise<File> =>
    new Promise<File>((resolve, reject) => {
      // eslint-disable-next-line no-new
      new Compressor(source, {
        quality,
        maxWidth,
        maxHeight: maxWidth,
        mimeType: "image/webp",
        convertTypes: [],
        success: (result) => {
          const mimeType = result.type || file.type || "image/png";
          const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
          resolve(
            new File([result], `${baseName}.${getImageExtension(mimeType)}`, {
              type: mimeType,
              lastModified: file.lastModified,
            })
          );
        },
        error: reject,
      });
    });

  return compress(file, 0.72, 1920).then(async (compressed) => {
    if (compressed.size <= 2 * 1024 * 1024 || compressed.size >= file.size) {
      return compressed.size < file.size ? compressed : file;
    }

    const smaller = await compress(compressed, 0.6, 1600);
    return smaller.size < compressed.size ? smaller : compressed;
  });
};

const compressVideo = async (file: File): Promise<File> => {
  const canCaptureVideo =
    typeof MediaRecorder !== "undefined" &&
    typeof HTMLVideoElement !== "undefined" &&
    typeof AudioContext !== "undefined" &&
    typeof HTMLCanvasElement.prototype.captureStream === "function";
  const mimeType =
    typeof MediaRecorder === "undefined"
      ? undefined
      : [
          "video/webm;codecs=vp9,opus",
          "video/webm;codecs=vp8,opus",
          "video/webm",
        ].find((type) => MediaRecorder.isTypeSupported(type));

  if (!canCaptureVideo || !mimeType) {
    NotiBase(
      "warning",
      "Trình duyệt không hỗ trợ nén video; tệp gốc sẽ được tải lên."
    );
    return file;
  }

  const video = document.createElement("video");
  const sourceUrl = URL.createObjectURL(file);
  let audioContext: AudioContext | undefined;
  let audioStream: MediaStream | undefined;
  let canvasStream: MediaStream | undefined;
  let animationFrame = 0;

  try {
    video.playsInline = true;
    video.preload = "auto";
    video.src = sourceUrl;

    const metadataReady = new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("Không đọc được video."));
    });
    audioContext = new AudioContext();
    const audioDestination = audioContext.createMediaStreamDestination();
    audioContext.createMediaElementSource(video).connect(audioDestination);
    await audioContext.resume();
    audioStream = audioDestination.stream;
    await metadataReady;

    if (!video.videoWidth || !video.videoHeight || !Number.isFinite(video.duration)) {
      throw new Error("Thông tin video không hợp lệ.");
    }

    const scale =
      Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Không thể khởi tạo bộ nén video.");

    canvasStream = canvas.captureStream(24);
    const stream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...audioStream.getAudioTracks(),
    ]);
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 1_200_000,
      audioBitsPerSecond: 96_000,
    });
    const chunks: Blob[] = [];

    const compressedBlob = await new Promise<Blob>((resolve, reject) => {
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onerror = () => reject(new Error("Không thể nén video."));
      recorder.onstop = () =>
        resolve(new Blob(chunks, { type: recorder.mimeType || mimeType }));

      const drawFrame = () => {
        if (video.ended || video.paused) return;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        animationFrame = requestAnimationFrame(drawFrame);
      };
      video.onended = () => {
        cancelAnimationFrame(animationFrame);
        if (recorder.state !== "inactive") recorder.stop();
      };
      video.onerror = () => {
        if (recorder.state !== "inactive") recorder.stop();
        reject(new Error("Không đọc được video."));
      };

      recorder.start(1000);
      video
        .play()
        .then(drawFrame)
        .catch(reject);
    });

    if (compressedBlob.size >= file.size) {
      NotiBase("info", "Bản nén không nhỏ hơn tệp gốc; giữ nguyên video.");
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "video";
    return new File([compressedBlob], `${baseName}.webm`, {
      type: compressedBlob.type,
      lastModified: file.lastModified,
    });
  } catch (error) {
    NotiBase(
      "warning",
      "Không thể nén video trên trình duyệt; tệp gốc sẽ được tải lên."
    );
    console.error("Error compressing video:", error);
    return file;
  } finally {
    cancelAnimationFrame(animationFrame);
    audioStream?.getTracks().forEach((track) => track.stop());
    canvasStream?.getTracks().forEach((track) => track.stop());
    if (audioContext?.state !== "closed") await audioContext?.close();
    video.pause();
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(sourceUrl);
  }
};

const mapFromFileUpload = (files: IFileUploadResponse[]): IMyUploadFile[] =>
  files.map((item) => ({
    uid: item.Id.toString(),
    name: item.FileName,
    url: item.Path,
    createdBy: item.CreatedBy,
    createdDate: item.CreatedDate,
    blobName: item.BlobName,
    type: getImageMimeType(item.FileName),
    status: "done",
  }));

const mapFromString = (
  files?: string | string[]
): IMyUploadFile[] | undefined => {
  if (!files) return undefined;

  const fileArray = Array.isArray(files) ? files : files.split("|");
  return fileArray.map((item) => ({
    uid: item,
    name: item,
    url: item,
    type: getImageMimeType(item),
    createdBy: "",
    createdDate: "",
  }));
};

type Props = {
  images: IMyUploadFile[];
  type: UploadType;
  compress?: boolean;
};

const handleFilesV2 = async ({
  images,
  type,
  compress,
}: Props): Promise<UploadResult> => {
  const keepImages: string[] = [];
  const filesData = new FormData();
  filesData.append("TableName", type);

  console.log(images);

  const compressPromises = images.map((e) => {
    // Đã tải lên lúc chọn ảnh: dùng lại, tải lần nữa sẽ mất watermark và để lại file thừa.
    if (e.status !== "error" && e.response?.data?.length) {
      keepImages.push(...processFiles([e]));
      return Promise.resolve(null);
    }
    if (e.originFileObj) {
      if (compress) return compressImage(e.originFileObj as File);
      filesData.append("files", e.originFileObj as File);
    }
    if (e.url) {
      keepImages.push(e.url);
    }
    return Promise.resolve(null);
  });
  try {
    const compressedFiles = await Promise.all(compressPromises);

    compressedFiles.forEach((e) => {
      if (e) {
        filesData.append("files", e);
      }
    });
  } catch (error) {
    NotiBase("error", "xử lý ảnh thất bại!");
    console.error("Error processing images:", error);
    throw error;
  }

  return {
    curFiles: keepImages,
    newFiles: filesData,
  };
};

const uploadImages = async (
  images: IMyUploadFile[],
  type: UploadType,
  watermark = false
): Promise<string[]> => {
  const files = await handleFilesV2({ images, type, compress: true });
  if (files.newFiles.has("files")) {
    files.newFiles.append("Watermark", String(watermark));
    files.newFiles.append("TableName", type);
    const result = await utilsApi.upload(files.newFiles);
    if (result?.data) {
      return files.curFiles ? [...files.curFiles, ...result.data] : result.data;
    }
  }
  return files.curFiles;
};

const uploadOriginImages = async (
  images: File[],
  TableName: number,
  resize?: boolean,
  watermark?: boolean
): Promise<string[]> => {
  const filesData = new FormData();
  filesData.append("tableName", TableName.toString());
  filesData.append("resize", resize?.toString() ?? "false");
  filesData.append("watermark", watermark?.toString() ?? "false");
  const compressPromises = images.map((e) => {
    return compressImage(e);
  });
  try {
    const compressedFiles = await Promise.all(compressPromises);

    compressedFiles.forEach((e) => {
      if (e) {
        filesData.append("files", e);
      }
    });

    const result = await imagesApi.upload(filesData);

    return result?.data;
  } catch (error) {
    NotiBase("error", "xử lý ảnh thất bại!");
    console.error("Error processing images:", error);
    throw error;
  }
};

const uploadFiles = async (
  images: IMyUploadFile[],
  type: UploadType
): Promise<string[]> => {
  const files = await handleFilesV2({ images, type, compress: false });
  if (files.newFiles.has("files")) {
    files.newFiles.append("TableName", type);
    const result = await utilsApi.upload(files.newFiles);
    if (result?.data) {
      return files.curFiles ? [...files.curFiles, ...result.data] : result.data;
    }
  }
  return files.curFiles;
};

const uploadRawFiles = async (
  files: File[],
  type: UploadType
): Promise<string[]> => {
  const formData = new FormData();
  formData.append("TableName", type);
  files.forEach((file) => formData.append("files", file));
  const result = await utilsApi.upload(formData);
  if (!Array.isArray(result?.data) || result.data.length !== files.length) {
    throw new Error("Tải tệp lên không thành công.");
  }
  return result.data;
};

const uploadVideo = async (file: File, type: UploadType): Promise<string> => {
  const filesData = new FormData();
  filesData.append("type", type);
  filesData.append("files", file);
  const result = await utilsApi.video(filesData);
  return result.data.toString();
};

const readQR = (file?: RcFile): Promise<string | null> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;

        ctx.drawImage(img, 0, 0, img.width, img.height);

        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const qrCode = jsQR(imageData.data, imageData.width, imageData.height);

        if (qrCode) {
          resolve(qrCode.data);
        } else {
          reject(new Error("Không tìm thấy QR"));
        }
      };
      img.src = event.target!.result as string;
    };
    if (file) reader.readAsDataURL(file);
  });
};

const downloadAsync = async (images: IMyUploadFile[]) => {
  console.log("images", images);

  const zip = new JSZip();

  const promises = images.map((e) =>
    fetch(e.url ?? "", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "origin",
      },
    })
  );
  const results = await Promise.all(promises);
  for (let idx = 0; idx < results.length; idx += 1) {
    const e = results[idx];
    // eslint-disable-next-line no-await-in-loop
    const blob = await e.blob();
    const path = images[idx].url?.split("/").pop();
    zip.file(path ?? "", blob);
  }

  const zipData = await zip.generateAsync({
    type: "blob",
    streamFiles: true,
  });
  console.log(zipData);
  // Create a download link for the zip file
  const link = document.createElement("a");
  link.href = window.URL.createObjectURL(zipData);
  link.download = "hinh-anh.zip";
  link.click();
};

const uploadFilesNoAuth = async (
  images: IMyUploadFile[],
  type: UploadType
): Promise<string[]> => {
  const files = await handleFilesV2({ images, type, compress: false });
  if (files.newFiles.has("files")) {
    const result = await utilsApi.uploadNoAuth(files.newFiles);
    if (result?.data) {
      return files.curFiles ? [...files.curFiles, ...result.data] : result.data;
    }
  }
  return files.curFiles;
};

const beforeUpload = (file: RcFile) => {
  const isValid = fileServices.validateFileUpload(file);
  if (!isValid) return false;

  if (isValid && file.type.includes("image")) {
    return compressImage(file).catch((error: unknown) => {
      NotiBase("error", "xử lý ảnh thất bại!");
      console.error("Error processing images:", error);
      throw error;
    });
  }

  if (file.type.startsWith("video/")) {
    return compressVideo(file);
  }

  return true;
};

type UploadFileReference = string | Pick<IFileUploadResponse, "Path">;

const processFiles = (
  files: UploadFile<{ data: UploadFileReference[] }>[]
): string[] => {
  const hasError = files.some((file) => file.status === "error");
  if (hasError) {
    NotiBase("error", "Thông tin hình ảnh không hợp lệ!");
    return [];
  }
  return files.flatMap((file) => {
    if (file.response?.data) {
      return file.response.data.map((item) =>
        typeof item === "string" ? item : item.Path
      );
    }
    return file?.url ?? [];
  });
};

const areFilesUploaded = (
  files: UploadFile<{ data: string[] }>[] | undefined
): boolean =>
  Boolean(
    files?.length &&
      files.every(
        (file) =>
          file.status !== "uploading" &&
          file.status !== "error" &&
          Boolean(file.url || file.response?.data?.length)
      )
  );

const fileTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const validateFile = (fileUpload: IMyUploadFile): boolean => {
  console.log("fileUpload.type", fileUpload.type);

  const isJpgOrPng = fileTypes.includes(fileUpload.type ?? "");
  if (!isJpgOrPng) {
    NotiBase("error", `định dạng "${fileUpload.type}" không hợp lệ`);
  }
  const isLt2M = (fileUpload.size ?? 0) / 1024 / 1024 < 20;
  if (!isLt2M) {
    NotiBase("error", "Dung lượng <= 20MB!");
  }

  return (isJpgOrPng && isLt2M) || (Upload.LIST_IGNORE as any);
};
const validateImg = (fileUpload: IMyUploadFile): boolean => {
  console.log("size", fileUpload.size);

  const isSupportedImage = FILE_VALIDATION_RULES.IMAGE.allowedTypes.includes(
    fileUpload.type ?? ""
  );
  if (!isSupportedImage) {
    NotiBase("error", `định dạng "${fileUpload.type}" không hợp lệ`);
  }
  const isLt2M = (fileUpload.size ?? 0) / 1024 / 1024 < 8;
  if (!isLt2M) {
    NotiBase("error", "Dung lượng <= 8MB!");
  }

  return (isSupportedImage && isLt2M) || (Upload.LIST_IGNORE as any);
};

export const fileServices = {
  beforeUpload,
  processFiles,
  areFilesUploaded,

  validateFile,
  validateImg,
  getBase64,
  mapFromFileUpload,
  mapFromString,
  uploadImages,
  uploadOriginImages,
  uploadFilesNoAuth,
  uploadVideo,
  uploadFiles,
  uploadRawFiles,
  readQR,
  downloadAsync,

  validateFileUpload,
};
