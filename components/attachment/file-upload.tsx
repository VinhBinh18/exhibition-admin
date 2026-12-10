"use client";

import { useCallback, useState, useEffect, useRef, useContext } from "react";
import { useDropzone } from "react-dropzone";
import { Control, FieldValues, useController } from "react-hook-form";
import { AttachmentContext } from "./attachment-context";
import { X, CloudUpload, CloudDownload } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { attachmentApi } from "@/lib/api/attachment";
import { toast } from "sonner";

export interface FileItem {
  url: string;
  title?: string;
  tilte?: string;
  isWfx?: boolean;
}

export type FileUploadInitialItem =
  | FileItem
  | {
      FilePath?: string;
      FileName?: string;
      Id?: string;
      StyleId?: string;
      SortOrder?: number;
      url?: string;
      title?: string;
      tilte?: string;
      isWfx?: boolean;
    };

interface AttachmentDisplayItem {
  id: string;
  url: string;
  title: string;
  isWfx: boolean;
  sourceFile?: File;
}

function resolveInitialUrl(item: FileUploadInitialItem): string {
  if ("FilePath" in item && item.FilePath) return item.FilePath;
  if ("url" in item && item.url) return item.url;
  return "";
}

function resolveInitialTitle(item: FileUploadInitialItem): string {
  if ("FileName" in item && item.FileName) return item.FileName;
  return item.title || item.tilte || "file";
}

function resolveIsWfx(item: FileUploadInitialItem): boolean {
  return "isWfx" in item && item.isWfx === true;
}

function mapInitialToDisplayItems(items: FileUploadInitialItem[]): AttachmentDisplayItem[] {
  return items
    .map((item, index) => ({
      id: `initial-${resolveInitialUrl(item)}-${index}`,
      url: resolveInitialUrl(item),
      title: resolveInitialTitle(item),
      isWfx: resolveIsWfx(item)
    }))
    .filter((row) => row.url);
}

interface FileUploadProps {
  onFileSelect: (files: File[]) => void;
  type: "image" | "file";
  control: Control<FieldValues>;
  name: string;
  multiple?: boolean;
  initialValue?: FileUploadInitialItem[];
  /** Stable key so initial sync does not re-run every parent render */
  initialValueKey?: string;
  disabled?: boolean;
  /** View-only mode: allow preview/download but block add/remove */
  readOnly?: boolean;
}

export function FileUpload({
  onFileSelect,
  type,
  control,
  name,
  multiple = true,
  initialValue,
  initialValueKey = "",
  disabled = false,
  readOnly = false
}: FileUploadProps) {
  const { field } = useController({ name, control });
  const { setRemovedImgUrls, setRemovedFileUrls } = useContext(AttachmentContext);

  const [displayItems, setDisplayItems] = useState<AttachmentDisplayItem[]>([]);
  const filesRef = useRef<File[]>([]);
  const [selectedPreview, setSelectedPreview] = useState<string | null>(null);
  const onFileSelectRef = useRef(onFileSelect);
  onFileSelectRef.current = onFileSelect;

  const syncFilesRefToParent = useCallback((items: AttachmentDisplayItem[]) => {
    const newFiles = items.filter((item) => item.sourceFile).map((item) => item.sourceFile!);
    filesRef.current = newFiles;
    onFileSelectRef.current(newFiles);
  }, []);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (disabled) return;
      if (readOnly) return;
      if (!acceptedFiles?.length) return;

      const filesToAdd =
        type === "image"
          ? acceptedFiles.filter((file) => file.type.startsWith("image/"))
          : acceptedFiles;

      if (!filesToAdd.length) return;

      const batchId = Date.now();
      const newItems: AttachmentDisplayItem[] = filesToAdd.map((file, index) => ({
        id: `new-${batchId}-${index}`,
        url: URL.createObjectURL(file),
        title: file.name,
        isWfx: false,
        sourceFile: file
      }));

      setDisplayItems((prev) => {
        const next = multiple ? [...prev, ...newItems] : newItems;
        syncFilesRefToParent(next);
        return next;
      });
    },
    [disabled, multiple, readOnly, syncFilesRefToParent, type]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple,
    disabled: disabled || readOnly,
    accept: {
      "application/json": [".json"],
      "text/csv": [".csv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "message/rfc822": [".eml"],
      "application/vnd.ms-outlook": [".msg"],
      // Some systems (including WFX) label Outlook .msg files as generic binary.
      "application/octet-stream": [".msg"],
      "image/*": [".png", ".jpg", ".jpeg", ".gif", ".webp"],
      "video/*": [".mp4", ".webm", ".avi", ".mov"],
      "application/pdf": [".pdf"]
    }
  });

  const removeFile = useCallback(
    (itemId: string) => {
      if (disabled) return;
      if (readOnly) return;

      const target = displayItems.find((item) => item.id === itemId);
      if (!target || target.isWfx) return;

      const removedUrl = target.url;

      setDisplayItems((prev) => {
        const next = prev.filter((item) => item.id !== itemId);
        syncFilesRefToParent(next);
        return next;
      });

      if (Array.isArray(field.value)) {
        const removeIndex = displayItems.findIndex((item) => item.id === itemId);
        if (removeIndex >= 0) {
          field.onChange(field.value.filter((_: unknown, index: number) => index !== removeIndex));
        }
      }

      if (removedUrl && !removedUrl.startsWith("blob:")) {
        if (type === "image") {
          setRemovedImgUrls((prev) => [...prev, removedUrl]);
        } else {
          setRemovedFileUrls((prev) => [...prev, removedUrl]);
        }
      }

      if (removedUrl.startsWith("blob:")) {
        URL.revokeObjectURL(removedUrl);
      }
    },
    [
      disabled,
      displayItems,
      field,
      readOnly,
      syncFilesRefToParent,
      type,
      setRemovedImgUrls,
      setRemovedFileUrls
    ]
  );

  const downloadFile = async (item: AttachmentDisplayItem) => {
    try {
      const blob =
        item.isWfx || /^(https?:|blob:|data:)/i.test(item.url)
          ? await fetch(item.url).then((response) => {
              if (!response.ok) throw new Error(`Failed to download file (${response.status})`);
              return response.blob();
            })
          : await attachmentApi.downloadAttachment(item.url);
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = item.title || "file";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => window.URL.revokeObjectURL(downloadUrl), 1000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to download file");
    }
  };

  useEffect(() => {
    const items = mapInitialToDisplayItems(initialValue ?? []);
    setDisplayItems(items);
    filesRef.current = [];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by initialValueKey
  }, [initialValueKey]);

  useEffect(() => {
    return () => {
      displayItems.forEach((item) => {
        if (item.url.startsWith("blob:")) {
          URL.revokeObjectURL(item.url);
        }
      });
    };
  }, [displayItems]);

  const imageItems = type === "image" ? displayItems : [];
  const fileItems = type === "file" ? displayItems : [];

  return (
    <>
      <Card
        {...getRootProps()}
        className={cn(
          "relative h-[200px] w-full border-2 border-dashed p-6 transition-all duration-200",
          disabled
            ? "cursor-not-allowed opacity-60"
            : readOnly
              ? "cursor-default"
              : "cursor-pointer",
          isDragActive
            ? "border-primary bg-primary/5"
            : "bg-background hover:border-primary hover:bg-accent border-gray-300"
        )}>
        <input {...getInputProps()} />

        <div className="flex h-full w-full flex-col items-center justify-center">
          {imageItems.length > 0 ? (
            <div className="flex h-full w-full gap-2 overflow-x-auto pb-2">
              {imageItems.map((item) => (
                <div
                  key={item.id}
                  className="relative flex h-full w-1/2 flex-shrink-0 items-center justify-center">
                  {!disabled && !readOnly && !item.isWfx && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      className="absolute top-0 right-0 h-8 w-8 rounded-full bg-white/70 hover:bg-white/90"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(item.id);
                      }}>
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon"
                    className="absolute top-0 left-0 h-8 w-8 rounded-full bg-white/70 hover:bg-white/90"
                    aria-label={`Download ${item.title || "image"}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      void downloadFile(item);
                    }}>
                    <CloudDownload className="h-4 w-4" />
                  </Button>

                  <img
                    src={item.url}
                    alt={item.title}
                    className="h-full w-full object-contain"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPreview(item.url);
                    }}
                  />
                </div>
              ))}
            </div>
          ) : fileItems.length > 0 ? (
            <div className="relative max-h-[120px] w-full overflow-y-auto text-center">
              <CloudUpload className="text-primary mx-auto h-10 w-10" />
              {fileItems.map((item) => (
                <div key={item.id} className="mt-2 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    className="text-primary flex items-center gap-1 text-sm font-medium hover:underline"
                    onClick={(e) => {
                      e.stopPropagation();
                      void downloadFile(item);
                    }}>
                    <CloudDownload className="h-4 w-4" />
                    {item.title || "file"}
                  </button>
                  {!disabled && !readOnly && !item.isWfx && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(item.id);
                      }}>
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <CloudUpload className="text-primary h-10 w-10" />
          )}

          <div className="mt-4 text-center">
            {isDragActive ? (
              <p className="text-muted-foreground text-sm">
                Drop the <span className="text-lg font-bold text-red-500">{type}</span> here
              </p>
            ) : readOnly ? (
              <p className="text-muted-foreground text-sm">
                You can download available {type} items
              </p>
            ) : (
              <p className="text-muted-foreground text-sm">
                Drag and drop a <span className="text-lg font-bold text-red-500">{type}</span> here,
                or click to select
              </p>
            )}
          </div>
        </div>
      </Card>

      <Dialog open={!!selectedPreview} onOpenChange={() => setSelectedPreview(null)}>
        <DialogContent className="max-w-3xl">
          {selectedPreview && (
            <img src={selectedPreview} alt="Preview" className="h-auto w-full object-contain" />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
