import { gtasApiService } from "@/lib/api-service";

export interface ApiResponse<T> {
  success: boolean | string;
  status: number | string;
  message: string;
  data: T;
}

export interface AttachmentFile {
  fileName: string;
  filePath: string;
  contentType?: string | null;
  fileSize: number;
}

const BASE_PATH = "/import-tool/attachments";

const unwrap = <T>(
  response: { data: ApiResponse<T>; error?: string },
  fallbackMessage: string
): T => {
  if (response.error || !response.data?.success) {
    throw new Error(response.error || response.data?.message || fallbackMessage);
  }
  return response.data.data;
};

/** POST /upload — form field tên file. filePath là object key dùng cho download và remove. */
const uploadAttachment = async (file: File): Promise<AttachmentFile> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await gtasApiService.post<ApiResponse<AttachmentFile>>(
    `${BASE_PATH}/upload`,
    formData
  );
  return unwrap(response, "Failed to upload file");
};

/** GET /download?objectKey= — backend trả file thô, không bọc JSON. */
const downloadAttachment = async (objectKey: string): Promise<Blob> => {
  const url = `${BASE_PATH}/download?objectKey=${encodeURIComponent(objectKey)}`;
  const response = await gtasApiService.get<Blob>(url, { responseType: "blob" });
  if (response.error || !response.data) {
    throw new Error(response.error || "Failed to download file");
  }
  return response.data;
};

/** DELETE /remove?objectKey= — objectKey phải là filePath do upload trả về. */
const removeAttachment = async (objectKey: string): Promise<void> => {
  const url = `${BASE_PATH}/remove?objectKey=${encodeURIComponent(objectKey)}`;
  const response = await gtasApiService.delete<ApiResponse<null>>(url);
  unwrap(response, "Failed to remove file");
};

export const attachmentApi = {
  uploadAttachment,
  downloadAttachment,
  removeAttachment,
};
