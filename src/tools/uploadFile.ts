import type { RcFile } from "antd/es/upload";
import type { MessageInstance } from "antd/es/message/interface";

import api from "../api/auth/api";

export interface UploadFileOptions {
  file: File | RcFile;
  messageApi: MessageInstance;
  successMessage?: string;
  errorMessage?: string;
  endpoint?: string;
}

/**
 * Uploads a file to the server and returns the uploaded file URL.
 */
export const uploadFile = async ({
  file,
  messageApi,
  successMessage = "File uploaded successfully",
  errorMessage = "Failed to upload file",
  endpoint = "/file/upload",
}: UploadFileOptions): Promise<string> => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post(endpoint, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (!response.data?.success) {
      throw new Error("Upload failed");
    }

    const url = response.data.data;
    messageApi.success(successMessage);
    return url;
  } catch (error) {
    messageApi.error(errorMessage);
    throw error instanceof Error ? error : new Error(errorMessage);
  }
};

export default uploadFile;
