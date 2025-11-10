import type { FC, ReactNode } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { RcFile } from "antd/es/upload";
import type { UploadRequestOption } from "rc-upload/lib/interface";
import { Upload, Typography } from "antd";
import { createUseStyles } from "react-jss";

import { UploadCloudIcon } from "../../../assets/icons";
import { Color } from "../../../assets/colors";

export interface ImageUploadProps {
  /**
   * Current image URL.
   */
  value?: string;
  /**
   * Callback triggered when upload succeeds with the uploaded image URL.
   */
  onChange?: (value: string) => void;
  /**
   * Async function responsible for uploading the file and returning the image URL.
   */
  uploadRequest: (file: RcFile) => Promise<string>;
  /**
   * Callback fired right before upload starts.
   */
  onUploadStart?: () => void;
  /**
   * Callback fired after upload succeeds.
   */
  onUploadSuccess?: (url: string) => void;
  /**
   * Callback fired when upload fails.
   */
  onUploadError?: (error: Error) => void;
  /**
   * Disable the uploader.
   */
  disabled?: boolean;
  /**
   * Custom icon displayed in the uploader.
   */
  icon?: ReactNode;
  /**
   * Primary title text.
   */
  title?: string;
  /**
   * Secondary description text.
   */
  description?: string;
  /**
   * Helper hint text displayed below the description.
   */
  hint?: string;
  /**
   * Hint shown when an image is already uploaded.
   */
  replaceHint?: string;
  /**
   * Alt text for the preview image.
   */
  previewAlt?: string;
  /**
   * Accept attribute passed to the underlying input.
   */
  accept?: string;
  /**
   * Additional class name for the root element.
   */
  className?: string;
}

const useStyles = createUseStyles({
  root: {
    width: "100%",
  },
  upload: {
    width: "100%",
    "& .ant-upload": {
      width: "100%",
    },
  },
  control: {
    width: "100%",
    borderRadius: 16,
    border: `1px dashed ${Color.border.primary}`,
    backgroundColor: "#FFFFFF",
    padding: 24,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: 8,
    cursor: "pointer",
    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
    "&:hover": {
      borderColor: Color.brand.secondary,
      boxShadow: "0 0 0 4px rgba(127, 86, 217, 0.08)",
    },
  },
  controlDisabled: {
    cursor: "not-allowed",
    opacity: 0.6,
    "&:hover": {
      borderColor: Color.border.primary,
      boxShadow: "none",
    },
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    border: `1px solid ${Color.border.secondary}`,
    display: "grid",
    placeItems: "center",
    backgroundColor: "#F5F5F7",
    color: Color.brand.secondary,
  },
  textPrimary: {
    color: Color.brand.secondary,
    fontWeight: 600,
  },
  textSecondary: {
    color: Color.text.tertiary["600"],
  },
  hint: {
    color: Color.text.quaternary["500"],
    fontSize: 12,
  },
  previewImage: {
    width: "100%",
    maxWidth: 480,
    borderRadius: 16,
    objectFit: "cover",
  },
  replaceHint: {
    color: Color.text.quaternary["500"],
    fontSize: 12,
  },
});

export const ImageUpload: FC<ImageUploadProps> = ({
  value,
  onChange,
  uploadRequest,
  onUploadStart,
  onUploadSuccess,
  onUploadError,
  disabled = false,
  icon,
  title = "Click to upload",
  description = "or drag and drop",
  hint = "SVG, PNG, JPG or GIF (max. 800×400px)",
  replaceHint = "Click or drag to replace image",
  previewAlt = "Uploaded image preview",
  accept = "image/*",
  className,
}) => {
  const classes = useStyles();
  const [previewUrl, setPreviewUrl] = useState<string>(value ?? "");
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    setPreviewUrl(value ?? "");
  }, [value]);

  const resolvedIcon = useMemo(() => icon ?? <UploadCloudIcon />, [icon]);

  const handleCustomRequest = useCallback(
    async (options: UploadRequestOption) => {
      const { file, onSuccess, onError } = options;
      try {
        if (!file) {
          throw new Error("No file provided");
        }

        onUploadStart?.();
        setIsUploading(true);
        const url = await uploadRequest(file as RcFile);
        setPreviewUrl(url);
        onChange?.(url);
        onUploadSuccess?.(url);
        onSuccess?.(url);
      } catch (error) {
        const uploadError =
          error instanceof Error ? error : new Error("Upload failed");
        onUploadError?.(uploadError);
        onError?.(uploadError);
      } finally {
        setIsUploading(false);
      }
    },
    [onChange, onUploadError, onUploadStart, onUploadSuccess, uploadRequest]
  );

  const controlClassName = useMemo(() => {
    const baseClass = classes.control;
    const disabledClass =
      disabled || isUploading ? classes.controlDisabled : "";
    const externalClass = className ?? "";
    return [baseClass, disabledClass, externalClass].filter(Boolean).join(" ");
  }, [
    className,
    classes.control,
    classes.controlDisabled,
    disabled,
    isUploading,
  ]);

  return (
    <div className={classes.root}>
      <Upload
        accept={accept}
        showUploadList={false}
        customRequest={handleCustomRequest}
        disabled={disabled || isUploading}
        className={classes.upload}
      >
        <div className={controlClassName}>
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt={previewAlt}
                className={classes.previewImage}
              />
              <Typography.Text className={classes.replaceHint}>
                {replaceHint}
              </Typography.Text>
            </>
          ) : (
            <>
              <div className={classes.icon}>{resolvedIcon}</div>
              <Typography.Text className={classes.textPrimary}>
                {title}
              </Typography.Text>
              <Typography.Text className={classes.textSecondary}>
                {description}
              </Typography.Text>
              <Typography.Text className={classes.hint}>{hint}</Typography.Text>
            </>
          )}
        </div>
      </Upload>
    </div>
  );
};

export default ImageUpload;
