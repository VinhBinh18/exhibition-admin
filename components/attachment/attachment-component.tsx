"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useForm } from "react-hook-form";
import type { IFileAttachment } from "@/lib/api/style";
import {
  FileUpload,
  type FileUploadInitialItem
} from "./file-upload";
import {
  mapWfxDocumentsToInitial,
  mapWfxPicturesToInitial,
  mapWfxFilesPayloadToInitial,
  parseWfxFilesPayload
} from "./wfx-attachment-utils";

export interface AttachmentFileItem {
  title?: string;
  updateDate?: string;
  Id?: string;
  StyleId?: string;
  FileName?: string;
  FilePath?: string;
  SortOrder?: number;
  isWfx?: boolean;
}

interface MediaFormData {
  images: File[];
  files: File[];
}

interface MediaEditData {
  images: AttachmentFileItem[];
  files: AttachmentFileItem[];
}

interface AttachmentComponentProps {
  onFormDataChange: (data: MediaFormData) => void;
  wfxArticleDetail?: any | null;
  dataEdit?: {
    Id?: string | number;
    attachedImages?: IFileAttachment[];
    fileAttachments?: IFileAttachment[];
    /** Parsed from WFXFileJSON on get-by-id */
    wfxFiles?: unknown;
    mediaJson?: string | MediaEditData;
    media?: MediaEditData;
  } | null;
  isProcess?: boolean;
  embedded?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}

function mapApiAttachmentsToInitial(
  items: IFileAttachment[] | undefined
): FileUploadInitialItem[] {
  if (!items?.length) return [];
  return items
    .slice()
    .sort((a, b) => (a.SortOrder ?? 0) - (b.SortOrder ?? 0))
    .map((a) => ({
      url: a.FilePath,
      title: a.FileName,
      FilePath: a.FilePath,
      FileName: a.FileName,
      Id: a.Id,
      StyleId: a.StyleId,
      SortOrder: a.SortOrder,
      isWfx: false
    }));
}

export default function AttachmentComponent({
  onFormDataChange,
  wfxArticleDetail,
  dataEdit,
  isProcess = false,
  embedded = false,
  disabled = false,
  readOnly = false
}: AttachmentComponentProps) {
  const { control, watch, setValue, reset } = useForm<MediaFormData>({
    mode: "onChange",
    defaultValues: {
      images: [],
      files: []
    }
  });

  const images = watch("images");
  const files = watch("files");

  const onFormDataChangeRef = useRef(onFormDataChange);
  onFormDataChangeRef.current = onFormDataChange;

  useEffect(() => {
    onFormDataChangeRef.current({ images, files });
  }, [images, files]);

  const editSourceKey = useMemo(() => {
    const savedWfx = parseWfxFilesPayload(dataEdit?.wfxFiles);
    return [
      dataEdit?.Id ?? "",
      wfxArticleDetail?.ArticleID ?? "",
      dataEdit?.attachedImages?.length ?? 0,
      dataEdit?.fileAttachments?.length ?? 0,
      savedWfx?.Pictures?.length ?? 0,
      savedWfx?.DocumentsLarge?.length ?? 0,
      savedWfx?.DocumentsTechpack?.length ?? 0,
      wfxArticleDetail?.Pictures?.length ?? 0,
      wfxArticleDetail?.DocumentsLarge?.length ?? 0,
      wfxArticleDetail?.DocumentsTechpack?.length ?? 0
    ].join("|");
  }, [dataEdit, wfxArticleDetail]);

  useEffect(() => {
    reset({
      images: [],
      files: []
    });
  }, [editSourceKey, reset]);

  const mediaData = useMemo((): {
    images: FileUploadInitialItem[];
    files: FileUploadInitialItem[];
  } => {
    // Live WFX article (create / sync flow)
    const wfxArticleImages = mapWfxPicturesToInitial(wfxArticleDetail);
    const wfxArticleFiles = mapWfxDocumentsToInitial(wfxArticleDetail);

    // Saved WFX snapshot from record (WFXFileJSON → wfxFiles)
    const savedWfxFrom = mapWfxFilesPayloadToInitial(dataEdit?.wfxFiles);

    let savedImages: FileUploadInitialItem[] = [];
    let savedFiles: FileUploadInitialItem[] = [];

    if (dataEdit) {
      const hasApiLists =
        Array.isArray(dataEdit.attachedImages) || Array.isArray(dataEdit.fileAttachments);

      if (hasApiLists) {
        savedImages = mapApiAttachmentsToInitial(dataEdit.attachedImages);
        savedFiles = mapApiAttachmentsToInitial(dataEdit.fileAttachments);
      } else if (isProcess && dataEdit.mediaJson) {
        const legacy =
          typeof dataEdit.mediaJson === "string"
            ? JSON.parse(dataEdit.mediaJson)
            : dataEdit.mediaJson;
        savedImages = legacy?.images ?? [];
        savedFiles = legacy?.files ?? [];
      } else if (dataEdit.media) {
        savedImages = dataEdit.media.images ?? [];
        savedFiles = dataEdit.media.files ?? [];
      }
    }

    return {
      images: [...wfxArticleImages, ...savedWfxFrom.images, ...savedImages],
      files: [...wfxArticleFiles, ...savedWfxFrom.files, ...savedFiles]
    };
  }, [dataEdit, isProcess, wfxArticleDetail]);

  const handleFilesSelect = useCallback(
    (selected: File[]) => {
      setValue("files", selected, { shouldDirty: true });
    },
    [setValue]
  );

  const handleImagesSelect = useCallback(
    (selected: File[]) => {
      setValue("images", selected, { shouldDirty: true });
    },
    [setValue]
  );

  const filesInitialKey = useMemo(
    () =>
      mediaData.files
        .map((item) => ("FilePath" in item ? item.FilePath : item.url) ?? "")
        .join("|"),
    [mediaData.files]
  );

  const imagesInitialKey = useMemo(
    () =>
      mediaData.images
        .map((item) => ("FilePath" in item ? item.FilePath : item.url) ?? "")
        .join("|"),
    [mediaData.images]
  );

  const uploadContent = (
    <div className="">
      <FileUpload
        type="file"
        control={control as any}
        name="files"
        onFileSelect={handleFilesSelect}
        initialValue={mediaData.files}
        initialValueKey={filesInitialKey}
        multiple={true}
        disabled={disabled}
        readOnly={readOnly}
      />
      {/* <FileUpload
        type="image"
        control={control as any}
        name="images"
        onFileSelect={handleImagesSelect}
        initialValue={mediaData.images}
        initialValueKey={imagesInitialKey}
        multiple={true}
        disabled={disabled}
        readOnly={readOnly}
      /> */}
    </div>
  );

  if (embedded) {
    return <div className="max-h-[700px] overflow-y-auto">{uploadContent}</div>;
  }

  return <div className="max-h-[700px] overflow-y-auto">{uploadContent}</div>;
}
